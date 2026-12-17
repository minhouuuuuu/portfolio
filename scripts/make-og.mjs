// Captures the home's social card, public/og/home-{en,fr}.jpg: the relief
// itself, as the site draws it, at 1200 × 630. Like the grain tile, the
// output is committed; run this again when the hero changes.
//
// It needs a production server and a machine with a GPU (a CPU renderer gets
// no relief, D-035):
//   npm run build && npx next start -p 3100
//   node scripts/make-og.mjs [http://localhost:3100]
// CHROME_PATH picks the browser; otherwise Playwright's Chrome channel.
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const base = process.argv[2] ?? 'http://localhost:3100'
const out = new URL('../public/og/', import.meta.url)
mkdirSync(out, { recursive: true })

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
for (const [lang, path] of [
  ['en', '/'],
  ['fr', '/fr'],
]) {
  // Reduced motion: the plate is pressed on the first frame, no Print run.
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  // Centred, so a square crop of the card keeps the name. The relief
  // rasterises the name where the DOM puts it, so it is set before it starts.
  await page.addInitScript((css) => {
    addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: css })))
  }, '.hero { justify-items: center; text-align: center } .hero-name .line { margin-inline: auto }')
  await page.goto(base + path, { waitUntil: 'load' })
  await page.waitForFunction(() => document.querySelector('.hero')?.dataset.relief, null, { timeout: 20_000 })
  const relief = await page.evaluate(() => document.querySelector('.hero').dataset.relief)
  if (relief !== 'ready') throw new Error(`No relief on ${path} (${relief}): this machine draws without a GPU`)
  // The card is the plate: no corners, no clock, no buttons.
  await page.addStyleTag({ content: '.chrome, .skip-link, .print-run, .hero-press, .hero-light { display: none !important }' })
  await page.waitForTimeout(1500)
  await page.screenshot({ path: new URL(`home-${lang}.jpg`, out).pathname, type: 'jpeg', quality: 86 })
  console.log(`public/og/home-${lang}.jpg`)
  await page.close()
}
await browser.close()
