// Captures the stills of the Press Room, public/lab/{slug}.jpg at 1600 × 1000,
// from the experiments themselves: each one is started on its page, given a
// few seconds (and, for the ones that answer the pointer, a pass of the
// mouse), then its stage is captured. The stills are committed; run this
// again when an experiment changes how it looks.
//
// The reliefs run on the site's canvas, under their block, so the capture
// is of the screen where the block is.
//
// It needs a production server and a machine with a GPU:
//   npm run build && npx next start -p 3100
//   node scripts/make-lab-posters.mjs [http://localhost:3100]
// SLUGS=a,b limits it to some experiments. CHROME_PATH picks the browser;
// otherwise Playwright's Chrome channel.
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const base = process.argv[2] ?? 'http://localhost:3100'
const out = new URL('../public/lab/', import.meta.url)
mkdirSync(out, { recursive: true })

/** How long each one runs before the capture (ms), and what the mouse does. */
const plans = {
  'ascii-fluid': { wait: 50, sweep: true },
  'physics-particles': { wait: 4500 },
  'flow-field': { wait: 9000 },
  donut: { wait: 3500 },
  // Starts by itself on its page (autostart).
  'flow-globe': { wait: 3000, auto: true },
  piano: { wait: 2500, keys: ['KeyA', 'KeyD', 'KeyG'] },
  // The two reliefs start by themselves, like the home's hero.
  'ink-diffusion': { wait: 2500, relief: true, drops: 2 },
  typeset: { wait: 1500, relief: true, sweep: true },
}
const slugs = process.env.SLUGS ? process.env.SLUGS.split(',') : Object.keys(plans)

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--enable-unsafe-webgpu', '--enable-gpu', '--ignore-gpu-blocklist'],
})
for (const slug of slugs) {
  const plan = plans[slug]
  // The stage is 16:10; a 1760 px wide window gives it 1600 px or so.
  const page = await browser.newPage({ viewport: { width: 1760, height: 1400 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`${base}/lab/${slug}`, { waitUntil: 'networkidle' })
  // The ink cursor and the fixed corners are not part of the experiment.
  await page.addStyleTag({ content: '.ink-cursor, header.chrome { display: none !important }' })
  const stage = page.locator(plan.relief ? '.lab-relief .hero' : '.lab-stage')
  await stage.scrollIntoViewIfNeeded()
  if (plan.relief) {
    // Pressed, and the seal down: the relief has played its entrance.
    await page.locator('.lab-relief .hero[data-relief="ready"][data-stamp="down"]').waitFor({ timeout: 30_000 })
  } else {
    if (!plan.auto) await page.getByRole('button', { name: 'Run the experiment' }).click()
    await page.locator('.lab-stage[data-state="running"]').waitFor({ timeout: 30_000 })
  }
  const box = await stage.boundingBox()
  for (let i = 0; i < (plan.drops ?? 0); i++) {
    await page.mouse.click(box.x + box.width * (0.35 + 0.3 * i), box.y + box.height * (0.45 + 0.1 * i))
    await page.waitForTimeout(400)
  }
  if (plan.sweep) {
    for (let i = 0; i <= 60; i++) {
      const t = i / 60
      await page.mouse.move(box.x + box.width * (0.15 + 0.7 * t), box.y + box.height * (0.5 + 0.28 * Math.sin(t * Math.PI * 2)))
      await page.waitForTimeout(16)
    }
  }
  for (const key of plan.keys ?? []) {
    await page.keyboard.down(key)
    await page.waitForTimeout(120)
  }
  await page.waitForTimeout(plan.wait)
  // Elsewhere the mouse leaves the stage, so no hover state is in the
  // picture; on ASCII Fluid the hover is the picture.
  if (!plan.sweep) await page.mouse.move(2, 2)
  const file = new URL(`${slug}.jpg`, out)
  await stage.screenshot({ path: file.pathname, type: 'jpeg', quality: 82, animations: 'allow' })
  console.log(slug, `${Math.round(box.width)}×${Math.round(box.height)}`, errors.length ? `errors: ${errors.join(' | ')}` : 'ok')
  await page.close()
}
await browser.close()
