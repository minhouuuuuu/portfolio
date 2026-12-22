// Writes public/textures/rub-mask.png: the leading edge of the ink as a hand
// rubs the back of the sheet (lib/pull, D-065). The loofah's fibres catch
// the relief unevenly, so the ink comes up in dry streaks along the stroke
// before it closes. Transparent on the left, whole ink on the right.
//
//   node scripts/make-rub-mask.mjs

import { smoothstep, vnoise, writeInkMask } from './lib/ink-mask.mjs'

const W = 160
const H = 224

writeInkMask('rub-mask.png', W, H, (x, y) => {
  // How far each row of fibres reaches ahead, broad then fine.
  const reach = vnoise(3, y / 26) * 0.5 + vnoise(11, y / 9) * 0.3 + vnoise(23, y / 2.6) * 0.2
  // Gaps along a streak, stretched the way the hand goes.
  const gaps = vnoise(x / 22, y / 2.2) * 0.6 + vnoise(x / 7, y / 1.6) * 0.4
  const along = x / (W - 1)
  const ink = along * 1.75 - (1 - reach) * 0.62 - gaps * (1 - along) * 0.7
  return smoothstep(0.02, 0.3, ink)
})
