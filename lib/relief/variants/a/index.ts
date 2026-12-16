// Prototype A: the raking-light relief. One fullscreen pass of the shared
// relief shader: the name pressed into the paper, lit by a lamp that follows
// the pointer.
import { createProgram, drawFullscreen, FULLSCREEN_VS } from '../../engine/gl'
import { mountRelief } from '../../runtime'
import { NOISE_GLSL, RELIEF_GLSL, RELIEF_UNIFORMS_GLSL } from '../../shaders/relief'
import type { Mount } from '../../types'

const FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
${RELIEF_GLSL}
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 css = vec2(vUv.x, 1.0 - vUv.y) * uCss;
  float ink;
  outColor = vec4(shadeRelief(css, ink), 1.0);
}`

export const mount: Mount = (o) =>
  mountRelief(o, async (ctx, scene) => {
    const p = await createProgram(ctx, FULLSCREEN_VS, FS)
    return {
      draw(f) {
        p.use()
        scene.setUniforms(p, { cssW: f.cssW, cssH: f.cssH, dpr: f.dpr, depth: f.depth, ink: f.ink, diep: f.diep, state: f.state, paper: f.paper, ink3: f.ink3 })
        drawFullscreen(ctx, null, f.width, f.height)
      },
      dispose() {
        ctx.gl.deleteProgram(p.program)
      },
    }
  })
