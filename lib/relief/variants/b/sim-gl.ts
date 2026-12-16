// The ink model on WebGL2: two RGBA16F targets, one fragment pass per step.
// Needs EXT_color_buffer_float to render into half floats.
import { bindTexture, createProgram, createTarget, deleteTarget, drawFullscreen, FULLSCREEN_VS, type GL, type Target } from '../../engine/gl'
import { NOISE_GLSL } from '../../shaders/relief'
import { INIT_GLSL, INK, PERM_GLSL, STEP_GLSL } from './physics'
import type { Drop, GridSpec, InkSim } from './sim'

const head = `#version 300 es
precision highp float;
`

export async function createGLSim(ctx: GL): Promise<InkSim | null> {
  if (!ctx.floatTargets) return null
  const { gl } = ctx
  const [init, step] = await Promise.all([
    createProgram(ctx, FULLSCREEN_VS, head + INIT_GLSL),
    createProgram(ctx, FULLSCREEN_VS, head + NOISE_GLSL + PERM_GLSL + STEP_GLSL),
  ])
  let targets: [Target, Target] | null = null
  let grid: GridSpec | null = null

  const free = () => {
    if (targets) targets.forEach((t) => deleteTarget(ctx, t))
    targets = null
  }

  return {
    api: 'webgl2',
    encoding: 0,
    init(g, ink) {
      if (!targets || !grid || grid.cols !== g.cols || grid.rows !== g.rows) {
        free()
        const make = () => createTarget(ctx, g.cols, g.rows, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR)
        targets = [make(), make()]
      }
      grid = g
      init.use()
      bindTexture(ctx, 0, ink.texture)
      init.setInt('uInkMask', 0)
      init.set('uCss', g.cssW, g.cssH)
      init.set('uScale', g.scale)
      init.set('uWet', INK.wet)
      drawFullscreen(ctx, targets[0], g.cols, g.rows)
    },
    step(n, drop: Drop | null) {
      if (!targets || !grid) return
      step.use()
      step.set('uGrid', grid.cols, grid.rows)
      step.set('uScale', grid.scale)
      step.set('uDiffuse', INK.diffuse)
      step.set('uAbsorb', INK.absorb)
      step.set('uDeposit', INK.deposit)
      step.set('uFix', INK.fix)
      step.set('uPin', INK.pin)
      step.set('uRedissolve', INK.redissolve)
      step.setInt('uState', 0)
      for (let i = 0; i < n; i++) {
        const d = i === 0 && drop ? drop : null
        step.set('uDrop', d?.x ?? 0, d?.y ?? 0, d?.water ?? 0, d?.radius ?? 1)
        bindTexture(ctx, 0, targets[0].tex)
        drawFullscreen(ctx, targets[1], grid.cols, grid.rows)
        targets = [targets[1], targets[0]]
      }
    },
    bind(c, unit) {
      if (targets) bindTexture(c, unit, targets[0].tex)
    },
    dispose() {
      free()
      gl.deleteProgram(init.program)
      gl.deleteProgram(step.program)
    },
  }
}
