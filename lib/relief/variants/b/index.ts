// Prototype B: the ink press. When the plate goes in, its ink and water soak
// into the dó paper: the ink creeps a few pixels along the fibres, gathers
// at the rim of each stroke and dries matte, then the paper holds still. A
// click drops water: wet enough, it lifts the settled ink and pushes it out
// into a ring. The model (physics.ts) runs on WebGPU compute when there is
// one, else on WebGL2; ?sim=webgl2 forces the second for comparison.
import { createProgram, drawFullscreen, FULLSCREEN_VS } from '../../engine/gl'
import { mountRelief, type FrameInput } from '../../runtime'
import { settingsForTier } from '../../tier'
import { NOISE_GLSL, RELIEF_GLSL, RELIEF_UNIFORMS_GLSL } from '../../shaders/relief'
import type { Mount } from '../../types'
import { dryTime, INK, tuneFromUrl } from './physics'
import type { Drop, InkSim } from './sim'
import { createGLSim } from './sim-gl'

const FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
uniform sampler2D uSim;
uniform vec2 uSimCss;    // CSS extent of the grid
uniform float uSimCode;  // 0 raw state, 1 presented
uniform float uSimOn;
uniform float uSoak;     // 0 fresh from the plate, 1 soaked in

// Total pigment, water, pigment the plate printed.
vec3 simAt(vec2 css) {
  vec4 s = texture(uSim, css / uSimCss);
  return uSimCode > 0.5 ? vec3(s.r * 2.0, s.g * 2.0, s.b) : vec3(s.g + s.b, s.r, s.a);
}

#define INK_HOOK
float inkHook(vec2 css, float m) {
  if (uSimOn < 0.5) return m;
  vec3 s = simAt(css);
  float printed = s.z;
  // Inside a stroke: lighter where water carried pigment away, darker at the
  // rim where it gathered; soaked ink dries a little lighter than wet.
  float kept = printed > 0.05 ? clamp(s.x / printed, 0.0, 1.0) : 1.0;
  float rim = printed > 0.05 ? clamp((s.x - printed) / printed, 0.0, 1.0) : 0.0;
  float body = m * kept * mix(1.0, mix(0.86, 1.0, rim), uSoak);
  // Outside it: pigment that travelled along the fibres.
  float bleed = smoothstep(0.01, 0.6, s.x - printed) * 0.8 * uInk;
  return max(body, bleed);
}

#define FINISH_HOOK
vec3 finishHook(vec2 css, vec3 col, vec3 N, vec3 H) {
  if (uSimOn < 0.5) return col;
  float wet = smoothstep(0.02, 0.5, simAt(css).y);
  col *= 1.0 - 0.07 * wet;
  return col + pow(max(dot(N, H), 0.0), 90.0) * 0.22 * wet;
}

${RELIEF_GLSL}
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 css = vec2(vUv.x, 1.0 - vUv.y) * uCss;
  float ink;
  outColor = vec4(shadeRelief(css, ink), 1.0);
}`

const isInteractive = (t: EventTarget | null) => t instanceof Element && !!t.closest('a, button, input, select, textarea, [role="button"]')

export const mount: Mount = (o) =>
  mountRelief(o, async (ctx, scene, tier) => {
    const { gl } = ctx
    const program = await createProgram(ctx, FULLSCREEN_VS, FS)
    tuneFromUrl(location.search)
    const forceGL = new URLSearchParams(location.search).get('sim') === 'webgl2'
    let sim: InkSim | null = null
    if (!forceGL) sim = await import('./sim-gpu').then((m) => m.createGPUSim(ctx)).catch((err) => (console.warn('[relief] WebGPU sim', err), null))
    sim ??= await createGLSim(ctx)
    const scale = settingsForTier(tier).simScale

    let builtFor = -1
    let grid: [number, number] = [1, 1]
    // 'flat': nothing pressed yet; 'wet': the ink is moving; 'dry': it holds.
    let phase: 'flat' | 'wet' | 'dry' = 'flat'
    let wetSince = 0
    let wetUntil = 0
    let soak = 0
    let carry = 0
    let pendingDrop: Drop | null = null
    let simMs = 0

    const runInstant = (seconds: number, drop: Drop | null) => {
      sim?.step(Math.ceil(seconds * INK.stepsPerSecond), drop)
    }

    const setUp = (f: FrameInput) => {
      if (!sim || !scene.inkCanvas || !scene.ink) return
      const cols = Math.ceil(f.cssW * scale)
      const rows = Math.ceil(f.cssH * scale)
      grid = [cols, rows]
      sim.init({ cols, rows, scale, cssW: f.cssW, cssH: f.cssH }, { canvas: scene.inkCanvas, texture: scene.ink })
      builtFor = scene.version
      // A rebuild after the print (a resize): show it already soaked in.
      if (phase !== 'flat') {
        runInstant(dryTime(INK.wet), null)
        phase = 'dry'
        soak = 1
      }
    }

    // A short click on the paper drops water there; a hold presses (runtime).
    let down: { x: number; y: number; t: number } | null = null
    const onDown = (e: PointerEvent) => {
      down = isInteractive(e.target) ? null : { x: e.clientX, y: e.clientY, t: performance.now() }
    }
    const onUp = (e: PointerEvent) => {
      if (!down || performance.now() - down.t > 300 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return
      const r = o.hero.getBoundingClientRect()
      pendingDrop = { x: e.clientX - r.left, y: e.clientY - r.top, water: INK.dropWater, radius: INK.dropRadius }
      down = null
    }
    o.hero.addEventListener('pointerdown', onDown)
    o.hero.addEventListener('pointerup', onUp)

    return {
      step(dt) {
        if (pendingDrop || phase === 'wet') carry += dt * INK.stepsPerSecond
        return phase === 'wet' || !!pendingDrop
      },
      draw(f) {
        if (sim && scene.version !== builtFor) setUp(f)
        const now = performance.now()
        const t0 = now
        if (sim) {
          // The plate starts in: animate the soak, unless the depth jumped
          // straight to the end (reduced motion, a repeat visit).
          if (phase === 'flat' && f.depth > 0.01) {
            if (f.depth > 0.9 || o.reducedMotion) {
              runInstant(dryTime(INK.wet), null)
              phase = 'dry'
              soak = 1
            } else {
              phase = 'wet'
              wetSince = now
              wetUntil = now + dryTime(INK.wet) * 1000
            }
          }
          if (pendingDrop && phase !== 'flat') {
            if (o.reducedMotion) {
              runInstant(dryTime(pendingDrop.water), pendingDrop)
            } else {
              wetUntil = Math.max(wetUntil, now + dryTime(pendingDrop.water) * 1000)
              if (phase === 'dry') phase = 'wet'
              sim.step(1, pendingDrop)
              carry = Math.max(0, carry - 1)
            }
            pendingDrop = null
          }
          if (phase === 'wet') {
            const n = Math.min(INK.maxStepsPerFrame, Math.floor(carry))
            carry -= n
            sim.step(n, null)
            soak = Math.min(1, Math.max(soak, (now - wetSince) / (dryTime(INK.wet) * 1000)))
            if (now > wetUntil) {
              phase = 'dry'
              carry = 0
            }
          }
          simMs = simMs * 0.9 + (performance.now() - t0) * 0.1
        }

        program.use()
        scene.setUniforms(program, { cssW: f.cssW, cssH: f.cssH, dpr: f.dpr, depth: f.depth, ink: f.ink, diep: f.diep, state: f.state, paper: f.paper, ink3: f.ink3 })
        if (sim) sim.bind(ctx, 2)
        program.setInt('uSim', 2)
        program.set('uSimOn', sim ? 1 : 0)
        program.set('uSimCode', sim?.encoding ?? 0)
        program.set('uSimCss', grid[0] / scale, grid[1] / scale)
        program.set('uSoak', soak)
        drawFullscreen(ctx, null, f.width, f.height)
      },
      extra: () => ({
        sim: sim ? `${sim.api} · ${grid.join('×')} · ${phase}` : 'none (no WebGPU, no float targets)',
        'sim cpu': `${simMs.toFixed(2)} ms/frame`,
      }),
      dispose() {
        o.hero.removeEventListener('pointerdown', onDown)
        o.hero.removeEventListener('pointerup', onUp)
        sim?.dispose()
        gl.deleteProgram(program.program)
      },
    }
  })
