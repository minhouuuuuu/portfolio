import { expect, test, type Page } from '@playwright/test'
import { milestones, routeKm } from '../content/route'
import { getDictionary } from '../lib/i18n'
import { MAX_ROUTE_POINTS } from '../lib/geo/route'

// 06, the Route: the server HTML, the pin on wide screens and every way of
// crossing it, the column on phones and under reduced motion, and no JS.

const t = getDictionary('en').route
const km = new Intl.NumberFormat('en-GB').format(routeKm)
const kmFr = new Intl.NumberFormat('fr-FR').format(routeKm)

const box = (page: Page) =>
  page.evaluate(() => {
    const s = document.getElementById('route')!
    const r = s.getBoundingClientRect()
    return { top: r.top + scrollY, bottom: r.bottom + scrollY, height: r.height, y: scrollY, vh: innerHeight }
  })

test('the server HTML holds every milestone and the computed distance', async ({ request }) => {
  // React separates adjacent text nodes with <!-- -->.
  const html = (await (await request.get('/')).text()).replaceAll('<!-- -->', '')
  expect(html).toContain('id="route"')
  expect(html).toContain(`data-km="${routeKm}"`)
  expect(html).toContain(`${km} ${t.distance}`)
  for (const m of milestones) expect(html).toContain(t.milestones[m.id].title)
  const fr = (await (await request.get('/fr')).text()).replaceAll('<!-- -->', '')
  expect(fr).toContain(`${kmFr} ${getDictionary('fr').route.distance}`)
})

test(`the map stays under ${MAX_ROUTE_POINTS} nodes`, async ({ page }) => {
  await page.goto('/')
  const { nodes, points } = await page.evaluate(() => {
    const svg = document.querySelector('#route svg')!
    const d = svg.querySelector('[data-route-line]')!.getAttribute('d')!
    return { nodes: svg.querySelectorAll('*').length + 1, points: d.match(/[ML]/g)!.length }
  })
  expect(nodes).toBeLessThanOrEqual(MAX_ROUTE_POINTS)
  expect(points).toBeLessThanOrEqual(MAX_ROUTE_POINTS)
})

test('an anchor lands on the section', async ({ page }) => {
  await page.goto('/#route')
  await expect.poll(async () => Math.abs((await page.locator('#route').boundingBox())!.y)).toBeLessThan(4)
})

test.describe('wide screens', () => {
  test.skip(({ isMobile }) => isMobile, 'phones keep the column')

  const pinned = async (page: Page) => {
    await page.goto('/')
    await expect(page.locator('#route')).toHaveAttribute('data-route', 'pinned', { timeout: 15_000 })
    const b = await box(page)
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), b.top)
    return box(page)
  }

  test('the keyboard scrolls through the pin, and the km follow', async ({ page }) => {
    const b = await pinned(page)
    expect(b.height).toBeGreaterThan(b.vh * 1.5)
    await expect(page.locator('[data-route-km]')).toHaveText('0')
    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), b.top)
    let midway = false
    for (let i = 0; i < 40 && (await box(page)).y < b.bottom; i++) {
      await page.keyboard.press('PageDown')
      await page.waitForTimeout(150)
      const shown = await page.locator('[data-route-km]').textContent()
      if (shown !== '0' && shown !== km) midway = true
    }
    expect(midway).toBe(true)
    expect((await box(page)).y).toBeGreaterThanOrEqual(b.bottom - b.vh)
    await expect(page.locator('[data-route-km]')).toHaveText(km)
    // The milestones slid by the whole row.
    expect(await page.locator('[data-route-track]').evaluate((el) => getComputedStyle(el).transform)).not.toBe('none')
  })

  test('the wheel crosses the section both ways', async ({ page }) => {
    const b = await pinned(page)
    await page.mouse.move(700, 450)
    for (let i = 0; i < 60 && (await box(page)).y < b.bottom; i++) await page.mouse.wheel(0, 200)
    await expect.poll(async () => (await box(page)).y, { timeout: 5000 }).toBeGreaterThan(b.bottom - b.vh)
    for (let i = 0; i < 60 && (await box(page)).y > b.top - b.vh; i++) await page.mouse.wheel(0, -200)
    await expect.poll(async () => (await box(page)).y, { timeout: 5000 }).toBeLessThan(b.top)
  })

  test('the scrubber moves the page milestone by milestone', async ({ page }) => {
    const b = await pinned(page)
    const scrub = page.getByRole('slider', { name: t.scrub })
    await scrub.focus()
    await expect(scrub).toBeFocused()
    await page.keyboard.press('End')
    await expect(page.locator('[data-route-km]')).toHaveText(km)
    expect((await box(page)).y).toBeCloseTo(b.bottom - b.vh, -1)
    await page.keyboard.press('ArrowLeft')
    await expect(scrub).toHaveAttribute('aria-valuetext', new RegExp(t.milestones.izhak.title))
    await expect(page.locator('#route')).toHaveAttribute('data-zone', 'strasbourg')
    await page.keyboard.press('Home')
    await expect(page.locator('[data-route-km]')).toHaveText('0')
    expect((await box(page)).y).toBeCloseTo(b.top, -1)
  })
})

test.describe('phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'phones only')

  test('keep the column, with no pin', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.waitForTimeout(2500)
    await expect(page.locator('#route')).not.toHaveAttribute('data-route', /.+/)
    await expect(page.locator('.route-scrub')).toBeHidden()
    // Armed at 0 below the fold, then counted up once the map comes in.
    await expect(page.locator('[data-route-km]')).toHaveText('0')
    await page.locator('.route-drawing').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(page.locator('[data-route-km]')).toHaveText(km, { timeout: 5000 })
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('is a vertical list at its final values', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.waitForTimeout(2500)
    await expect(page.locator('#route')).not.toHaveAttribute('data-route', /.+/)
    expect(await page.locator('[data-route-track]').evaluate((el) => getComputedStyle(el).display)).toBe('grid')
    await expect(page.locator('[data-route-km]')).toHaveText(km)
    const tops = await page.locator('.route-stop').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
    for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1])
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('lists the milestones and the distance in text', async ({ page }) => {
    await page.goto('/')
    for (const m of milestones) await expect(page.getByRole('heading', { name: t.milestones[m.id].title, exact: true })).toBeVisible()
    await expect(page.locator('[data-route-km]')).toHaveText(km)
    await expect(page.locator('.route-scrub')).toBeHidden()
  })
})
