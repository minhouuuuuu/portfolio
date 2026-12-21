// Thin WebGL2 helpers for the hero (D-011): no scene graph, no library.

export interface GL {
  gl: WebGL2RenderingContext
  /** Draw calls since the counter was last read. */
  drawCalls: number
  renderer: string
  floatTargets: boolean
  /** An empty vertex array of our own: the fullscreen triangle needs no
   *  attributes, and detect-gpu leaves one enabled on the default array. */
  vao: WebGLVertexArrayObject
  /** Where the view being drawn lands in the shared canvas (lib/stage), in
   *  device px from the bottom left, and its opacity. Set by the stage. */
  present: { x: number; y: number; alpha: number }
  /** Running totals for the Backstage HUD: draw calls and triangles since the
   *  context was made, and the textures alive now. */
  counts: { calls: number; triangles: number; textures: number }
}

/** Counts what the context draws and holds, whoever calls it (detect-gpu too). */
function countGl(gl: WebGL2RenderingContext): GL['counts'] {
  const counts = { calls: 0, triangles: 0, textures: 0 }
  const tris = (mode: number, n: number) =>
    mode === gl.TRIANGLES ? Math.floor(n / 3) : mode === gl.TRIANGLE_STRIP || mode === gl.TRIANGLE_FAN ? Math.max(0, n - 2) : 0
  const drawArrays = gl.drawArrays.bind(gl)
  gl.drawArrays = (mode, first, count) => {
    counts.calls++
    counts.triangles += tris(mode, count)
    drawArrays(mode, first, count)
  }
  const drawElements = gl.drawElements.bind(gl)
  gl.drawElements = (mode, count, type, offset) => {
    counts.calls++
    counts.triangles += tris(mode, count)
    drawElements(mode, count, type, offset)
  }
  const createTexture = gl.createTexture.bind(gl)
  gl.createTexture = () => {
    const t = createTexture()
    if (t) counts.textures++
    return t
  }
  const deleteTexture = gl.deleteTexture.bind(gl)
  gl.deleteTexture = (t) => {
    if (t && gl.isTexture(t)) counts.textures--
    deleteTexture(t)
  }
  return counts
}

/** The context of the shared canvas: transparent where no view draws. */
export function createGL(canvas: HTMLCanvasElement | OffscreenCanvas): GL | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: 'default',
    failIfMajorPerformanceCaveat: true,
  }) as WebGL2RenderingContext | null
  if (!gl) return null
  // Chrome and Firefox return the real renderer here; others may not.
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  const floatTargets = !!gl.getExtension('EXT_color_buffer_float')
  gl.getExtension('OES_texture_float_linear')
  return { gl, drawCalls: 0, renderer, floatTargets, vao: gl.createVertexArray()!, present: { x: 0, y: 0, alpha: 1 }, counts: countGl(gl) }
}

/** The vertex stage every pass shares: one triangle covering the viewport. */
export const FULLSCREEN_VS = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

export interface Program {
  program: WebGLProgram
  use(): void
  set(name: string, ...v: number[]): void
  setInt(name: string, v: number): void
  /** A whole uniform array of floats (size 1) or vecN (size 2 to 4). */
  setArray(name: string, size: 1 | 2 | 3 | 4, data: Float32Array): void
}

/**
 * Compiles and links without blocking the main thread where the driver
 * allows it (KHR_parallel_shader_compile): the status is polled once a frame
 * instead of read synchronously, which would stall until the GPU is done.
 */
export async function createProgram(ctx: GL, vs: string, fs: string): Promise<Program> {
  const { gl } = ctx
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const v = compile(gl.VERTEX_SHADER, vs)
  const f = compile(gl.FRAGMENT_SHADER, fs)
  const program = gl.createProgram()!
  gl.attachShader(program, v)
  gl.attachShader(program, f)
  gl.linkProgram(program)

  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  if (parallel) {
    while (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      await new Promise((r) => requestAnimationFrame(r))
    }
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = [gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(program)].filter(Boolean).join('\n')
    throw new Error(`Shader link failed:\n${log}`)
  }
  gl.deleteShader(v)
  gl.deleteShader(f)

  const locations = new Map<string, WebGLUniformLocation | null>()
  const loc = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
    return locations.get(name)!
  }
  return {
    program,
    use: () => gl.useProgram(program),
    set(name, ...v) {
      const l = loc(name)
      if (!l) return
      if (v.length === 1) gl.uniform1f(l, v[0])
      else if (v.length === 2) gl.uniform2f(l, v[0], v[1])
      else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2])
      else gl.uniform4f(l, v[0], v[1], v[2], v[3])
    },
    setInt(name, value) {
      const l = loc(name)
      if (l) gl.uniform1i(l, value)
    },
    setArray(name, size, data) {
      const l = loc(name)
      if (!l) return
      if (size === 1) gl.uniform1fv(l, data)
      else if (size === 2) gl.uniform2fv(l, data)
      else if (size === 3) gl.uniform3fv(l, data)
      else gl.uniform4fv(l, data)
    },
  }
}

export function createTexture(
  ctx: GL,
  opts: { width: number; height: number; internalFormat: number; format: number; type: number; data?: ArrayBufferView | null; filter?: number },
): WebGLTexture {
  const { gl } = ctx
  const tex = gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(gl.TEXTURE_2D, 0, opts.internalFormat, opts.width, opts.height, 0, opts.format, opts.type, opts.data ?? null)
  const filter = opts.filter ?? gl.LINEAR
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return tex
}

export interface Target {
  fbo: WebGLFramebuffer
  tex: WebGLTexture
  width: number
  height: number
}

export function createTarget(ctx: GL, width: number, height: number, internalFormat: number, format: number, type: number, filter?: number): Target {
  const { gl } = ctx
  const tex = createTexture(ctx, { width, height, internalFormat, format, type, filter })
  const fbo = gl.createFramebuffer()!
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  if (!ok) throw new Error('Framebuffer incomplete')
  return { fbo, tex, width, height }
}

export function deleteTarget(ctx: GL, t: Target) {
  ctx.gl.deleteFramebuffer(t.fbo)
  ctx.gl.deleteTexture(t.tex)
}

/**
 * Draws the fullscreen triangle into `target`, or, when null, into the view's
 * place in the shared canvas. A view that fades in is blended over the
 * cleared canvas, which leaves its colours premultiplied by its opacity.
 */
export function drawFullscreen(ctx: GL, target: Target | null, width: number, height: number) {
  const { gl } = ctx
  gl.bindVertexArray(ctx.vao)
  gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null)
  const fading = !target && ctx.present.alpha < 1
  if (fading) {
    gl.enable(gl.BLEND)
    gl.blendColor(0, 0, 0, ctx.present.alpha)
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA)
  }
  if (target) gl.viewport(0, 0, width, height)
  else gl.viewport(ctx.present.x, ctx.present.y, width, height)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  if (fading) gl.disable(gl.BLEND)
  ctx.drawCalls++
}

export function bindTexture(ctx: GL, unit: number, tex: WebGLTexture) {
  ctx.gl.activeTexture(ctx.gl.TEXTURE0 + unit)
  ctx.gl.bindTexture(ctx.gl.TEXTURE_2D, tex)
}

export function loseContext(ctx: GL) {
  ctx.gl.getExtension('WEBGL_lose_context')?.loseContext()
}
