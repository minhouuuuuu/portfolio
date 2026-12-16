import type { SpringPreset } from '@/lib/motion'

/**
 * A damped spring solved in closed form, so a step of any length lands where
 * many small steps would, and a dropped frame never makes it blow up. It is
 * parameterised like Apple's springs: a damping ratio and a response time
 * (ART_DIRECTION §7). Retargeting keeps the current value and velocity, so
 * every motion is interruptible.
 */
export class Spring {
  value: number
  target: number
  velocity = 0
  settled = true

  private wn = 0
  private zeta = 1

  constructor(
    preset: SpringPreset,
    value = 0,
    /** Below these the spring snaps to its target and reports settled. */
    private readonly rest = { delta: 1e-4, speed: 1e-3 },
  ) {
    this.value = value
    this.target = value
    this.setPreset(preset)
  }

  setPreset(preset: SpringPreset) {
    this.wn = (2 * Math.PI) / preset.response
    this.zeta = preset.damping
  }

  /** Moves the goal. A velocity, in units per second, hands over a gesture's momentum. */
  setTarget(target: number, velocity?: number) {
    this.target = target
    if (velocity !== undefined) this.velocity = velocity
    this.settled = this.value === target && this.velocity === 0
  }

  /** Jumps to a value with no motion. */
  snap(value: number) {
    this.value = value
    this.target = value
    this.velocity = 0
    this.settled = true
  }

  /** Advances by `dt` seconds. Returns true while the spring is still moving. */
  step(dt: number): boolean {
    if (this.settled) return false
    const { wn, zeta } = this
    const x0 = this.value - this.target
    const v0 = this.velocity
    let x: number
    let v: number

    if (Math.abs(zeta - 1) < 1e-6) {
      const e = Math.exp(-wn * dt)
      const b = v0 + wn * x0
      x = e * (x0 + b * dt)
      v = e * (v0 - wn * dt * b)
    } else if (zeta < 1) {
      const wd = wn * Math.sqrt(1 - zeta * zeta)
      const e = Math.exp(-zeta * wn * dt)
      const c = Math.cos(wd * dt)
      const s = Math.sin(wd * dt)
      const b = (v0 + zeta * wn * x0) / wd
      x = e * (x0 * c + b * s)
      v = e * (v0 * c - (x0 * wd + zeta * wn * b) * s)
    } else {
      const root = wn * Math.sqrt(zeta * zeta - 1)
      const r1 = -zeta * wn + root
      const r2 = -zeta * wn - root
      const a = (v0 - r2 * x0) / (r1 - r2)
      const b = x0 - a
      const e1 = Math.exp(r1 * dt)
      const e2 = Math.exp(r2 * dt)
      x = a * e1 + b * e2
      v = a * r1 * e1 + b * r2 * e2
    }

    if (Math.abs(x) < this.rest.delta && Math.abs(v) < this.rest.speed) {
      this.snap(this.target)
      return false
    }
    this.value = this.target + x
    this.velocity = v
    return true
  }
}
