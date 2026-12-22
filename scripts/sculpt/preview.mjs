// node scripts/sculpt/preview.mjs <outdir>: lit previews of each sculpture,
// to judge the forms before they reach the engine.
import sharp from 'sharp'
import { blur, contact, preview } from './lib.mjs'
import * as M from './motifs.mjs'

const out = process.argv[2] ?? '.'
const jobs = { stork: M.storkBody, wing: M.storkWing, hoaSua: M.hoaSua, banana: M.bananaLeaf, rice: M.rice }
for (const [name, make] of Object.entries(jobs)) {
  const t0 = performance.now()
  const f = make()
  const z = blur(f.z, f.w, f.h, 0.9)
  let hmax = 0
  for (const v of z) hmax = Math.max(hmax, v)
  const ao = contact(z, f.w, f.h, 7, 1.6, hmax * 0.35)
  const rgb = preview(z, ao, f.w, f.h)
  await sharp(rgb, { raw: { width: f.w, height: f.h, channels: 3 } }).png().toFile(`${out}/sculpt-${name}.png`)
  console.log(name, f.w, f.h, 'hmax', hmax.toFixed(1), Math.round(performance.now() - t0) + ' ms')
}
