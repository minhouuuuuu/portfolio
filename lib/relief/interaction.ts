import { duration, spring as presets, type SpringPreset } from '@/lib/motion'
import { play } from '@/lib/sound'
import { Spring } from './spring'

export interface Point {
  x: number
  y: number
}

export interface InteractionState {
  /** Where the lamp stands, relative to the name centre in hero half-sizes. */
  lamp: Point
  /** Hold pressure, 0..1, below 0 for a moment when the paper springs back. */
  press: number
  /** CSS px from the hero's top-left corner. */
  pressAt: Point
  /** The ink print left by the last hold, 1 fresh to 0 gone. */
  inkPulse: number
}

export interface Interaction {
  state(): InteractionState
  /** Advances the springs. Returns true while anything still moves. */
  step(dt: number): boolean
  /** One slow pass of the lamp, for screens without hover. */
  sweep(): void
  /** Asks for the gyroscope (iOS shows a permission prompt). */
  enableTilt(): Promise<boolean>
  destroy(): void
}

/** Top-left, ART_DIRECTION §4. Also where the lamp stays under reduced motion. */
const REST: Point = { x: -0.75, y: -0.85 }

const isInteractive = (t: EventTarget | null) => t instanceof Element && !!t.closest('a, button, input, select, textarea, [role="button"]')

export function createInteraction(opts: {
  hero: HTMLElement
  /** The visually hidden "hold Space" button. */
  pressButton: HTMLButtonElement | null
  reducedMotion: boolean
  /** Centre of the name, CSS px in the hero. */
  nameCenter: () => Point
  request: () => void
}): Interaction {
  const rest = { delta: 1e-3, speed: 1e-2 }
  const lx = new Spring(presets.light, REST.x, rest)
  const ly = new Spring(presets.light, REST.y, rest)
  const press = new Spring(presets.default, 0, rest)
  let pressAt = opts.nameCenter()
  let pressing = false
  let inkPulse = 0
  const cleanups: (() => void)[] = []

  const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
    target.addEventListener(type, fn as EventListener, o)
    cleanups.push(() => target.removeEventListener(type, fn as EventListener, o))
  }

  const local = (clientX: number, clientY: number): Point => {
    const r = opts.hero.getBoundingClientRect()
    return { x: clientX - r.left, y: clientY - r.top }
  }

  const aimLamp = (p: Point, preset: SpringPreset = presets.light) => {
    if (opts.reducedMotion) return
    const r = opts.hero.getBoundingClientRect()
    const c = opts.nameCenter()
    lx.setPreset(preset)
    ly.setPreset(preset)
    lx.setTarget(Math.max(-1.6, Math.min(1.6, (p.x - c.x) / (r.width / 2))))
    ly.setTarget(Math.max(-1.6, Math.min(1.6, (p.y - c.y) / (r.height / 2))))
    opts.request()
  }

  const pressDown = (at: Point) => {
    pressing = true
    // For styles, and for the tests: the plate is held.
    opts.hero.dataset.pressing = ''
    pressAt = at
    press.setPreset(presets.default)
    press.setTarget(1)
    // The platen lands on the same event that starts it moving.
    play('press')
    opts.request()
  }

  const pressUp = () => {
    if (!pressing) return
    pressing = false
    delete opts.hero.dataset.pressing
    // The paper comes back with the momentum it has, and bounces once.
    press.setPreset(opts.reducedMotion ? presets.default : presets.release)
    press.setTarget(0)
    inkPulse = 1
    play('release')
    opts.request()
  }

  on(window, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return
    aimLamp(local(e.clientX, e.clientY))
  })

  on(opts.hero, 'pointerdown', (e) => {
    if (e.button !== 0 || isInteractive(e.target)) return
    const p = local(e.clientX, e.clientY)
    if (e.pointerType === 'touch') aimLamp(p)
    pressDown(p)
  })
  on(window, 'pointerup', pressUp)
  on(window, 'pointercancel', pressUp)
  on(window, 'blur', pressUp)

  const btn = opts.pressButton
  if (btn) {
    const keydown = (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.repeat) return
      e.preventDefault()
      pressDown(opts.nameCenter())
    }
    const keyup = (e: KeyboardEvent) => {
      if (e.key !== ' ') return
      e.preventDefault()
      pressUp()
    }
    // Space on a button also fires click on keyup; nothing listens to it.
    btn.addEventListener('keydown', keydown)
    btn.addEventListener('keyup', keyup)
    btn.addEventListener('blur', pressUp)
    cleanups.push(() => {
      btn.removeEventListener('keydown', keydown)
      btn.removeEventListener('keyup', keyup)
      btn.removeEventListener('blur', pressUp)
    })
  }

  let tiltBase: number | null = null
  const onOrientation = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return
    tiltBase ??= e.beta
    const c = opts.nameCenter()
    const r = opts.hero.getBoundingClientRect()
    // Tilting the phone moves the lamp: 30° of tilt crosses half the hero.
    aimLamp({ x: c.x + (e.gamma / 30) * (r.width / 2), y: c.y + ((e.beta - tiltBase) / 30) * (r.height / 2) })
  }

  return {
    state: () => ({
      lamp: { x: lx.value, y: ly.value },
      press: press.value,
      pressAt,
      // Ease out: the print fades fast at first, then lingers.
      inkPulse: inkPulse * inkPulse,
    }),
    step(dt) {
      let moving = lx.step(dt)
      moving = ly.step(dt) || moving
      moving = press.step(dt) || moving
      if (inkPulse > 0 && !pressing) {
        inkPulse = Math.max(0, inkPulse - dt / duration.inkFade)
        moving = true
      }
      return moving
    },
    sweep() {
      if (opts.reducedMotion) return
      const r = opts.hero.getBoundingClientRect()
      const c = opts.nameCenter()
      aimLamp({ x: c.x + 0.8 * (r.width / 2), y: c.y - 0.7 * (r.height / 2) }, presets.lightSweep)
    },
    async enableTilt() {
      const DOE = (globalThis as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent
      if (!DOE) return false
      if (typeof DOE.requestPermission === 'function') {
        try {
          if ((await DOE.requestPermission()) !== 'granted') return false
        } catch {
          return false
        }
      }
      tiltBase = null
      on(window, 'deviceorientation', onOrientation)
      return true
    },
    destroy() {
      for (const c of cleanups) c()
      delete opts.hero.dataset.pressing
    },
  }
}
