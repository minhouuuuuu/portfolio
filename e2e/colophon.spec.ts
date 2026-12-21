import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Slice S9: the Colophon, section 07 of the home (#about).

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const section = (html: string) => html.slice(html.indexOf('id="about"'), html.indexOf('</section>', html.indexOf('id="about"')))

async function toPrintedAt(page: Page) {
  await page.waitForLoadState('load')
  await page.locator('[data-metric="note"]').evaluate((el) => el.scrollIntoView({ block: 'center' }))
}

test('the server HTML holds the Colophon with the stats at their real value', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const about = section(html)
  expect(about.length).toBeGreaterThan(0)
  for (const v of ['>4<', '>~60<', '>9<']) expect(about).toContain(v)
  expect(about).not.toMatch(/data-roll="[^"]*"[^>]*>\s*<span>0</)
  // The lab figures stand in until the visitor's own arrive.
  expect(about).toContain('753')
  expect(about).toContain('Figures from the last lab run')
  expect(about).toContain('%2Fcolophon%2Fold-site-1440.jpg')
  expect(about).toContain('%2Fcolophon%2Fnew-site-1440.jpg')

  const fr = section(await (await request.get('/fr')).text())
  expect(fr).toContain('Qui je suis')
  expect(fr).toContain('>~60<')
})

test('web-vitals is not on the way to the LCP', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const scripts = [...html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map((m) => m[1])
  expect(scripts.length).toBeGreaterThan(0)
  for (const src of new Set(scripts)) expect(await (await request.get(src)).text(), src).not.toContain('largest-contentful-paint')
})

test('the compare is a range the keyboard moves', async ({ page }) => {
  await page.goto('/')
  const input = page.getByRole('slider', { name: 'Old site or new site' })
  await input.focus()
  await expect(input).toHaveAttribute('aria-valuetext', '50% old site')
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowLeft')
  await expect(input).toHaveValue('40')
  await expect(input).toHaveAttribute('aria-valuetext', '40% old site')
  const split = () => page.locator('.compare').evaluate((el) => (el as HTMLElement).style.getPropertyValue('--split'))
  expect(await split()).toBe('40')
  await page.keyboard.press('End')
  expect(await split()).toBe('100')
  await page.keyboard.press('Home')
  expect(await split()).toBe('0')
  await expect(input).toHaveAttribute('aria-valuetext', '0% old site')
})

test('the live figures replace the lab ones once the section is on screen', async ({ page }) => {
  await page.goto('/')
  await toPrintedAt(page)
  await expect(page.locator('[data-metric="note"]')).toHaveText('Measured in your browser, on this visit.', { timeout: 10_000 })
  await expect(page.locator('[data-metric="fps"]')).toHaveAttribute('data-live', '')
  await expect(page.locator('[data-metric="js"]')).toHaveAttribute('data-live', '')
  await expect(page.locator('[data-metric="fps"]')).toHaveText(/^\d+$/)
})

test('the Colophon has no axe violations', async ({ page }) => {
  await page.goto('/')
  await toPrintedAt(page)
  const results = await new AxeBuilder({ page }).include('#about').withTags(AXE_TAGS).analyze()
  expect(results.violations).toEqual([])
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the stats fade in without moving, and the compare still works', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    const figure = page.locator('#about [data-roll] > span').first()
    await figure.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(figure).toHaveCSS('opacity', '1')
    await expect(figure).toHaveCSS('transform', 'none')
    const input = page.getByRole('slider', { name: 'Old site or new site' })
    await input.focus()
    await page.keyboard.press('PageDown')
    await expect(input).not.toHaveValue('50')
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the text, the stats, the lab figures and both pictures are there', async ({ page }) => {
    await page.goto('/')
    const about = page.locator('#about')
    await expect(about.getByRole('heading', { level: 2 })).toHaveText('About me, and how this site is made')
    for (const v of ['4', '~60', '9']) await expect(about.locator('[data-roll]', { hasText: new RegExp(`^${v}$`) })).toBeVisible()
    await expect(page.locator('[data-metric="note"]')).toHaveText(/last lab run/)
    await expect(page.locator('[data-metric="lcp"]')).toHaveText('753 ms')
    await expect(about.getByRole('img', { name: /Minh, smiling/ })).toBeVisible()
    await expect(about.getByRole('img', { name: /The old home page/ })).toBeAttached()
    await expect(about.getByRole('img', { name: /This home page/ })).toBeAttached()
    // An input that moves nothing would only confuse.
    await expect(about.getByRole('slider')).toHaveCount(0)
  })
})
