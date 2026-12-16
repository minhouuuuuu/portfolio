/// <reference types="@webgpu/types" />
// The ink model on WebGPU compute. The hero renders with WebGL2 (D-011) and
// the two APIs share no textures, so each frame the state is drawn into a
// small 8-bit WebGPU canvas outside the DOM, and WebGL uploads that canvas:
// a copy the browser keeps on the GPU, at the grid's size (a few hundred
// cells across), with no readback through JavaScript.
import { bindTexture, createTexture, type GL } from '../../engine/gl'
import { INIT_WGSL, INK, PRESENT_WGSL, STEP_WGSL } from './physics'
import type { Drop, GridSpec, InkSim } from './sim'

const PARAMS_BYTES = 64

export async function createGPUSim(ctx: GL): Promise<InkSim | null> {
  if (!('gpu' in navigator)) return null
  const adapter = await navigator.gpu.requestAdapter()
  if (!adapter) return null
  const device = await adapter.requestDevice()
  const format = navigator.gpu.getPreferredCanvasFormat()
  const module = (code: string) => device.createShaderModule({ code })
  const [stepPipe, initPipe, presentPipe] = await Promise.all([
    device.createComputePipelineAsync({ layout: 'auto', compute: { module: module(STEP_WGSL), entryPoint: 'main' } }),
    device.createComputePipelineAsync({ layout: 'auto', compute: { module: module(INIT_WGSL), entryPoint: 'main' } }),
    device.createRenderPipelineAsync({
      layout: 'auto',
      vertex: { module: module(PRESENT_WGSL), entryPoint: 'vs' },
      fragment: { module: module(PRESENT_WGSL), entryPoint: 'fs', targets: [{ format }] },
      primitive: { topology: 'triangle-list' },
    }),
  ])

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgpu')
  if (!context) {
    device.destroy()
    return null
  }
  const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' })
  const params = device.createBuffer({ size: PARAMS_BYTES, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const paramsDrop = device.createBuffer({ size: PARAMS_BYTES, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const { gl } = ctx
  const display = createTexture(ctx, { width: 1, height: 1, internalFormat: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE })

  let grid: GridSpec | null = null
  let states: [GPUTexture, GPUTexture] | null = null
  let inkTex: GPUTexture | null = null
  // [read 0 → write 1, read 1 → write 0] × [no drop, drop]
  let stepGroups: GPUBindGroup[][] = []
  let presentGroups: GPUBindGroup[] = []
  let current = 0
  let dirty = false

  const writeParams = (buffer: GPUBuffer, drop: Drop | null) => {
    if (!grid) return
    const g = grid
    device.queue.writeBuffer(
      buffer,
      0,
      new Float32Array([
        g.cols, g.rows, g.cssW, g.cssH,
        g.scale, INK.diffuse, INK.absorb, INK.deposit,
        INK.redissolve, INK.wet, INK.fix, INK.pin,
        drop?.x ?? 0, drop?.y ?? 0, drop?.water ?? 0, drop?.radius ?? 1,
      ]),
    )
  }

  const present = (encoder: GPUCommandEncoder) => {
    const pass = encoder.beginRenderPass({
      colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }],
    })
    pass.setPipeline(presentPipe)
    pass.setBindGroup(0, presentGroups[current])
    pass.draw(3)
    pass.end()
    dirty = true
  }

  const freeGrid = () => {
    states?.forEach((t) => t.destroy())
    states = null
  }

  return {
    api: 'webgpu',
    encoding: 1,
    init(g, ink) {
      if (!states || !grid || grid.cols !== g.cols || grid.rows !== g.rows) {
        freeGrid()
        const make = () =>
          device.createTexture({ size: [g.cols, g.rows], format: 'rgba16float', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING })
        states = [make(), make()]
        canvas.width = g.cols
        canvas.height = g.rows
        context.configure({ device, format, alphaMode: 'opaque' })
      }
      grid = g
      writeParams(params, null)
      const src = ink.canvas
      if (!inkTex || inkTex.width !== src.width || inkTex.height !== src.height) {
        inkTex?.destroy()
        inkTex = device.createTexture({
          size: [src.width, src.height],
          format: 'rgba8unorm',
          usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
        })
      }
      device.queue.copyExternalImageToTexture({ source: src }, { texture: inkTex }, [src.width, src.height])

      const s = states
      stepGroups = [0, 1].map((from) =>
        [params, paramsDrop].map((buffer) =>
          device.createBindGroup({
            layout: stepPipe.getBindGroupLayout(0),
            entries: [
              { binding: 0, resource: { buffer } },
              { binding: 1, resource: s[from].createView() },
              { binding: 2, resource: s[1 - from].createView() },
            ],
          }),
        ),
      )
      presentGroups = [0, 1].map((i) => device.createBindGroup({ layout: presentPipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: s[i].createView() }] }))
      const initGroup = device.createBindGroup({
        layout: initPipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: params } },
          { binding: 1, resource: inkTex.createView() },
          { binding: 2, resource: s[0].createView() },
          { binding: 3, resource: sampler },
        ],
      })
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginComputePass()
      pass.setPipeline(initPipe)
      pass.setBindGroup(0, initGroup)
      pass.dispatchWorkgroups(Math.ceil(g.cols / 8), Math.ceil(g.rows / 8))
      pass.end()
      current = 0
      present(encoder)
      device.queue.submit([encoder.finish()])
    },
    step(n, drop) {
      if (!grid || !states || n <= 0) return
      if (drop) writeParams(paramsDrop, drop)
      const encoder = device.createCommandEncoder()
      for (let i = 0; i < n; i++) {
        const pass = encoder.beginComputePass()
        pass.setPipeline(stepPipe)
        pass.setBindGroup(0, stepGroups[current][i === 0 && drop ? 1 : 0])
        pass.dispatchWorkgroups(Math.ceil(grid.cols / 8), Math.ceil(grid.rows / 8))
        pass.end()
        current = 1 - current
      }
      present(encoder)
      device.queue.submit([encoder.finish()])
    },
    bind(c, unit) {
      bindTexture(c, unit, display)
      if (dirty) {
        // Upload the presented state; same task as the submit, so the canvas
        // still holds this frame's texture.
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
        dirty = false
      }
    },
    dispose() {
      freeGrid()
      inkTex?.destroy()
      params.destroy()
      paramsDrop.destroy()
      gl.deleteTexture(display)
      device.destroy()
    },
  }
}
