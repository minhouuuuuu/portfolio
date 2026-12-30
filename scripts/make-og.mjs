// Captures the social cards at 1200 × 630, from the pages themselves:
// - public/og/home-{en,fr}.jpg: the relief, as the site draws it;
// - public/og/work-{slug}.jpg: a case study's title and first picture. The
//   card holds no translated text, so one serves both languages.
// Like the grain tile, the output is committed; run this again when the hero
// or a project's picture changes.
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
for (const [lang, path] of process.env.SLUGS ? [] : [
  ['en', '/'],
  ['fr', '/fr'],
]) {
  // Reduced motion: the plate is pressed on the first frame, no Print run.
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  // Centred, so a square crop of the card keeps the name. The relief
  // rasterises the name where the DOM puts it, so it is set before it starts.
  await page.addInitScript((css) => {
    addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: css })))
  }, '.hero { justify-items: center; text-align: center } .hero-meta { justify-items: center } .hero-name .line { margin-inline: auto }')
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
// The case studies: everything but the title and the hero picture is set
// aside, and the two sit side by side.
const slugs = process.env.SLUGS?.split(',') ?? ['art', 'wattwiller', 'askar', 'brasserie-licorne', 'salpa', 'our-future', 'filedrop']
const card = `
  .chrome, .skip-link, .next-proof, article > :not(header):not(.frame), header > p, .case-gist { display: none !important }
  main { padding: 0 !important }
  article { grid-template-columns: 1fr 1.15fr !important; align-items: center; align-content: center; column-gap: 56px !important; height: 630px; padding: 0 56px !important; box-sizing: border-box }
  article > header { grid-column: 1 !important; grid-row: 1; gap: 20px }
  article > .frame { grid-column: 2 !important; grid-row: 1 }
  article h1 { font-size: 92px !important; overflow-wrap: anywhere }
  .proof-plate p.ui { display: none }
`
for (const slug of slugs) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  await page.goto(`${base}/work/${slug}`, { waitUntil: 'load' })
  await page.addStyleTag({ content: card })
  await page.waitForFunction(() => [...document.querySelectorAll('article > .frame img')].every((i) => i.complete && i.naturalWidth > 0))
  await page.waitForTimeout(600)
  await page.screenshot({ path: new URL(`work-${slug}.jpg`, out).pathname, type: 'jpeg', quality: 84 })
  console.log(`public/og/work-${slug}.jpg`)
  await page.close()
}
await browser.close()
