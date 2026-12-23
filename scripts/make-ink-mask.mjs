// Writes public/textures/ink-mask.png: the sprite of the Foreword's ink
// reveal (lib/motion.ts, inkReveal). Each frame is the same noise field cut
// at a rising threshold, so the ink spreads from the left along the paper's
// fibres instead of wiping in a straight edge. Black, with the ink in alpha.
//
//   node scripts/make-ink-mask.mjs

import { smoothstep, vnoise, writeInkMask } from './lib/ink-mask.mjs'

const FRAMES = 16 // inkReveal.frames
const W = 192
const H = 32

// Fibres run along the line: the noise is stretched horizontally.
function fbm(x, y) {
  let v = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < 4; i++) {
    v += amp * vnoise((x * f) / 14, (y * f) / 5)
    f *= 2
    amp *= 0.5
  }
  return v / 0.9375
}

writeInkMask('ink-mask.png', W * FRAMES, H, (px, y) => {
  const x = px % W
  const threshold = (Math.floor(px / W) / (FRAMES - 1)) * 1.3 - 0.15
  const value = (x / W) * 0.65 + fbm(x, y) * 0.35
  return smoothstep(threshold + 0.03, threshold - 0.03, value)
})
