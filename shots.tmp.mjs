// node hero-shots.mjs <outdir> [path]
import { chromium } from 'playwright-core'
const CHROME = '/Users/nguyenminh/.cache/chrome-for-testing/chrome/mac_arm-159.0.8154.107/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
const out = process.argv[2]
const path = process.argv[3] ?? '/'
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--ignore-gpu-blocklist','--use-angle=metal','--enable-gpu'] })
async function run(name, w, h, moves, extra) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await p.goto('http://localhost:3251' + path)
  await p.locator('.hero[data-stamp="down"]').waitFor({ timeout: 30000 }).catch(() => errs.push('no stamp'))
  await p.addStyleTag({ content: '.ink-cursor { display: none !important }' })
  let i = 0
  for (const [x, y] of moves) {
    await p.mouse.move(x * w, y * h, { steps: 12 })
    await p.waitForTimeout(1600)
    await p.screenshot({ path: `${out}/${name}-${i++}.png` })
  }
  if (extra) await extra(p, i)
  console.log(name, errs.length ? errs.join(' | ') : 'ok', await p.evaluate(() => document.querySelector('.hero')?.dataset.relief))
  await p.close()
}
await run('d1440', 1440, 900, [[0.15, 0.2], [0.85, 0.75], [0.5, 0.5]], async (p, i) => {
  await p.mouse.wheel(0, 450); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/d1440-${i}.png` })
})
await run('d390', 390, 844, [[0.5, 0.3]])
await b.close()
