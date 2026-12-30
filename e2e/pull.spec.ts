import { expect, test, type Page } from '@playwright/test'
import { pullIntro } from '../lib/motion'

// The press of a first visit (D-065): once a session, under 2 s, out of the
// way at the first gesture, and never in the way when it cannot run.

const sheet = (page: Page) => page.locator('.pull')
const pulled = (page: Page) => page.evaluate(() => document.documentElement.dataset.pull ?? null)

/** Notes when the sheet came and went, against the first paint. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __seen: Record<string, number> }
    w.__seen = {}
    new MutationObserver(() => {
      const now = document.documentElement?.dataset.pull ?? 'off'
      w.__seen[now] ??= performance.now()
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-pull'] })
  })

/** On a loaded machine the intro can start late, and it then leaves the sheet
 *  to the stylesheet: with no first paint on record it always takes over. */
const always = (page: Page) =>
  page.addInitScript(() => {
    const real = performance.getEntriesByName.bind(performance)
    performance.getEntriesByName = (name: string, type?: string) => (name === 'first-contentful-paint' ? [] : real(name, type))
  })

test('a first visit lands within 2 s of the first paint, then never plays again', async ({ page }) => {
  await watch(page)
  await page.goto('/')
  await expect.poll(() => pulled(page)).toBe(null)
  const took = await page.evaluate(() => {
    const { off } = (window as unknown as { __seen: Record<string, number> }).__seen
    return off - performance.getEntriesByName('first-contentful-paint')[0].startTime
  })
  // The budget is for a machine that keeps up; a loaded one gets some slack.
  expect(took).toBeGreaterThan(pullIntro.rub * 1000 - 50)
  expect(took).toBeLessThan((pullIntro.rub + pullIntro.turn) * 1000 + 700)
  await expect(sheet(page)).toBeHidden()
  await expect(page.locator('.pull-turn, .pull-block')).toHaveCount(0)
  await expect(page.locator('.chrome-tl')).toHaveCSS('opacity', '1')

  await page.reload()
  expect(await pulled(page)).toBe(null)
  await expect(sheet(page)).toBeHidden()
})

test('the sheet prints the name exactly where the page has it', async ({ page }) => {
  await always(page)
  await page.addInitScript(() => {
    new MutationObserver((_, o) => {
      if (!document.querySelector('.pull[data-turning]')) return
      o.disconnect()
      // Held on the last frame of the turn, before the sheet is taken away.
      for (const a of document.getAnimations())
        if ((a.effect as KeyframeEffect).target?.closest('.pull-turn')) {
          a.pause()
          a.currentTime = Number(a.effect!.getComputedTiming().endTime) - 0.01
        }
    }).observe(document, { attributes: true, subtree: true })
  })
  await page.goto('/')
  await page.waitForSelector('.pull[data-turning]')
  const off = await page.evaluate(() => {
    const name = document.querySelector('#hero-name')!
    const real = [...name.querySelectorAll('.line')].map((l) => l.getBoundingClientRect())
    // Every strip holds the whole page behind its own window.
    const strips = [...document.querySelectorAll('.pull-face-front')]
    return strips.flatMap((s) =>
      [...s.querySelectorAll('.line')].map((l, i) => {
        const r = l.getBoundingClientRect()
        return Math.max(Math.abs(r.left - real[i].left), Math.abs(r.top - real[i].top), Math.abs(r.right - real[i].right))
      }),
    )
  })
  expect(off.length).toBeGreaterThan(10)
  expect(Math.max(...off)).toBeLessThan(1)
})

for (const [gesture, act] of [
  ['a key', (page: Page) => page.keyboard.press('Tab')],
  ['a click', (page: Page) => page.mouse.click(300, 300)],
  ['the wheel', (page: Page) => page.mouse.wheel(0, 120)],
  ['a scroll', (page: Page) => page.evaluate(() => scrollTo(0, 600))],
] as const)
  test(`${gesture} clears it at once`, async ({ page, isMobile }) => {
    test.skip(isMobile && gesture === 'the wheel', 'no wheel on touch screens')
    await always(page)
    // Timed in the page, from the gesture to the sheet going.
    await page.addInitScript(() => {
      const w = window as unknown as { __took: number }
      let from = 0
      for (const type of ['keydown', 'pointerdown', 'wheel', 'scroll']) addEventListener(type, () => (from ||= performance.now()), { capture: true })
      new MutationObserver(() => {
        if (from && document.documentElement.dataset.pull === undefined) w.__took ??= performance.now() - from
      }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-pull'] })
    })
    await page.goto('/')
    await page.waitForFunction(() => document.documentElement.dataset.pull === 'run')
    await act(page)
    await expect(sheet(page)).toBeHidden()
    expect(await page.evaluate(() => (window as unknown as { __took: number }).__took)).toBeLessThan(pullIntro.rub * 1000)
    if (gesture === 'a key') await expect(page.locator('.skip-link')).toBeFocused()
    await expect(page.locator('.pull-turn')).toHaveCount(0)
  })

test('the LCP stays the text of the first paint, in type', async ({ page }) => {
  await always(page)
  await page.addInitScript(() => {
    const w = window as unknown as { __lcp: { at: number; tag: string; image: boolean }[] }
    w.__lcp = []
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { element: Element | null; url: string; renderTime: number })[])
        w.__lcp.push({ at: e.startTime, tag: e.element?.className ?? '', image: !!e.url })
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  await page.goto('/')
  await page.waitForFunction(() => document.documentElement.dataset.pull === 'run')
  await expect(sheet(page)).toBeHidden()
  const { lcp, fcp } = await page.evaluate(() => ({
    lcp: (window as unknown as { __lcp: { at: number; tag: string; image: boolean }[] }).__lcp.at(-1)!,
    fcp: performance.getEntriesByType('paint').find((e) => e.name === 'first-contentful-paint')!.startTime,
  }))
  expect(lcp.image).toBe(false)
  // The name, or on a phone the sentence under it (D-067): both are in the first paint.
  expect(['line', 'hero-line']).toContain(lcp.tag)
  // Nothing the intro adds later outgrows it: not the ink, its mask or the block.
  expect(lcp.at - fcp).toBeLessThan(20)
})

test('it plays without waiting for the app: no chunk, no React', async ({ page }) => {
  await always(page)
  await watch(page)
  await page.route(/_next\/static\/chunks\/.*\.js/, (r) => r.abort())
  await page.goto('/', { waitUntil: 'commit' })
  await page.waitForSelector('.pull[data-turning]')
  await expect(page.locator('.pull-strip').first()).toBeAttached()
  await expect.poll(() => pulled(page)).toBe(null)
  const seen = await page.evaluate(() => (window as unknown as { __seen: Record<string, number> }).__seen)
  // The whole rub and the whole turn, from the script's own start.
  expect(seen.off - seen.run).toBeGreaterThan((pullIntro.rub + pullIntro.turn) * 1000 - 50)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('the ink does not wait for its edge, which is fetched once', async ({ page }) => {
  await always(page)
  let release!: () => void
  const held = new Promise<void>((r) => (release = r))
  await page.route('**/textures/rub-mask.png', async (r) => {
    await held
    await r.continue()
  })
  await page.goto('/', { waitUntil: 'commit' })
  const rub = page.locator('.pull-rub').first()
  await expect(rub).toHaveCSS('mask-image', /^linear-gradient/)
  release()
  await expect(rub).toHaveCSS('mask-image', /rub-mask\.png/)
  await expect.poll(() => pulled(page)).toBe(null)
  expect(await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('rub-mask')).length)).toBe(1)
})

test('the relief still presses the name after the sheet has landed', async ({ page }) => {
  await always(page)
  // The app comes late, as on a slow connection: the intro is over by then.
  let release!: () => void
  const held = new Promise<void>((r) => (release = r))
  await page.route(/_next\/static\/chunks\/.*\.js/, async (r) => {
    await held
    await r.continue()
  })
  await page.goto('/', { waitUntil: 'commit' })
  await page.waitForSelector('.pull[data-turning]')
  await expect.poll(() => pulled(page)).toBe(null)
  release()
  await page.waitForSelector('.hero:is([data-relief="ready"], [data-relief="off"])')
  await expect(page.locator('.hero')).toHaveAttribute('data-stamp', 'down')
  await expect(sheet(page)).toBeHidden()
})

test('the stylesheet clears it alone when the script never runs', async ({ page }) => {
  await page.route('/', async (r) => {
    const res = await r.fetch()
    const html = await res.text()
    const cut = html.replace(/<script id="pull-script">[\s\S]*?<\/script>/, '')
    expect(cut.length).toBeLessThan(html.length)
    await r.fulfill({ response: res, body: cut })
  })
  await page.goto('/', { waitUntil: 'commit' })
  await expect(sheet(page)).toBeVisible()
  await expect(sheet(page)).toBeHidden({ timeout: 3000 })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('a failure of the intro leaves the page in view', async ({ page }) => {
  await always(page)
  await page.addInitScript(() => {
    Element.prototype.animate = () => {
      throw new Error('no animations here')
    }
  })
  await page.goto('/')
  await expect(sheet(page)).toBeHidden({ timeout: 2500 })
  expect(await pulled(page)).toBe(null)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('only the home opened at its top gets it', async ({ page }) => {
  for (const path of ['/#work', '/work', '/lab', '/?tier=low']) {
    await page.goto(path, { waitUntil: 'commit' })
    await page.waitForSelector('h1', { state: 'attached' })
    expect(await pulled(page), path).toBe(null)
    // A hash alone would not load a new document.
    await page.goto('about:blank')
  }
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('no sheet: the name is there', async ({ page }) => {
    await page.goto('/')
    expect(await pulled(page)).toBe(null)
    await expect(sheet(page)).toBeHidden()
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('no sheet: the name is there', async ({ page }) => {
    await page.goto('/')
    await expect(sheet(page)).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
