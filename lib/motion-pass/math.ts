// The pure part of the motion pass (D-058), tested in math.test.ts.

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v))

/**
 * Where a magnetic control leans for a pointer at (x, y): the shape by
 * `pull` of the pointer's offset from the box's centre, its label by
 * `labelPull` on top of it, each within its limit. The box is the control's
 * place at rest, so its own movement never feeds back into the pull.
 */
export function magnetOffset(
  box: Box,
  x: number,
  y: number,
  k: { pull: number; labelPull: number; max: number; labelMax: number },
): { shape: [number, number]; label: [number, number] } {
  const dx = x - (box.left + box.width / 2)
  const dy = y - (box.top + box.height / 2)
  return {
    shape: [clamp(dx * k.pull, k.max), clamp(dy * k.pull, k.max)],
    label: [clamp(dx * k.labelPull, k.labelMax), clamp(dy * k.labelPull, k.labelMax)],
  }
}

/**
 * The tilt of a card pressed at (x, y), in degrees: the side under the
 * pointer sinks away from the eye. rotateY > 0 sinks the right edge,
 * rotateX < 0 sinks the bottom one.
 */
export function pressTilt(box: Box, x: number, y: number, maxDeg: number): { rx: number; ry: number } {
  const nx = Math.max(-1, Math.min(1, ((x - box.left) / box.width) * 2 - 1))
  const ny = Math.max(-1, Math.min(1, ((y - box.top) / box.height) * 2 - 1))
  return { rx: -ny * maxDeg, ry: nx * maxDeg }
}

/**
 * The pile of the Errata. `progress[i]` is how far sheet i has come down
 * onto the pile, 0 to 1. A sheet sinks by one step for each sheet that has
 * landed on it, and its content fades under the first one. Its own
 * content inks in as it lands.
 */
export function pileState(
  progress: readonly number[],
  k: { tilt: number; scaleStep: number; dim: number; inkFrom: number; inkTo: number },
): { tilt: number; scale: number; ink: number; lift: number }[] {
  return progress.map((p, i) => {
    let depth = 0
    for (let j = i + 1; j < progress.length; j++) depth += progress[j]
    // Its own text inks in on its way down…
    const inked = k.dim + (1 - k.dim) * Math.max(0, Math.min(1, (p - k.inkFrom) / (k.inkTo - k.inkFrom)))
    // …and fades under the first sheet laid on it.
    const covered = 1 - Math.min(1, depth) * (1 - k.dim)
    return {
      tilt: (1 - p) * k.tilt,
      scale: 1 - depth * k.scaleStep,
      ink: Math.min(inked, covered),
      lift: 1 - p,
    }
  })
}
