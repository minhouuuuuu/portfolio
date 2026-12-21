import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// The footer (slice S11, D-045): the links, and the name whose
// capitals stretch down as the page reaches its end.

const stretch = (page: Page) =>
  page.locator('.stretch-name').evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--stretch')))
const pageHeight = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight)

/** Scrolls to `share` of the way from the name entering the viewport to the bottom of the page. */
/** After `load` and an idle moment, the Route grows by its pinned length
 *  (components/home/RouteMotion.tsx): measure the page after that. */
async function settled(page: Page) {
  await page.waitForLoadState('load')
  await page.waitForFunction(() => {
    const route = document.getElementById('route')
    const pins = matchMedia('(min-width: 48rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)').matches
    return !route || !pins || route.dataset.route === 'pinned'
  })
}

async function scrollInto(page: Page, share: number) {
  await page.evaluate((share) => {
    const start = document.querySelector('.stretch-name')!.getBoundingClientRect().top + scrollY - innerHeight
    const end = document.documentElement.scrollHeight - innerHeight
    window.scrollTo(0, start + (end - start) * share)
  }, share)
}

test('is in the server HTML, with the name once for screen readers', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('<footer class="site-footer"')
  expect(html).toContain('<span class="sr-only" lang="vi">Nguyễn Minh</span>')
  // The visible letters, in capitals with their accents, are hidden from screen readers.
  expect(html).toMatch(/<span class="stretch-name-word" aria-hidden="true">/)
  expect(html).toContain('Ễ')
})

test('has the pages, the email, the CVs and the networks, without axe violations', async ({ page }) => {
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  const nav = footer.getByRole('navigation', { name: 'Footer' })
  for (const name of ['Work', 'Lab', 'About', 'Contact']) await expect(nav.getByRole('link', { name, exact: true })).toHaveCount(1)
  await expect(footer.getByRole('link', { name: 'minhstrasbourg@gmail.com' })).toHaveAttribute('href', 'mailto:minhstrasbourg@gmail.com')
  await expect(footer.getByRole('link', { name: 'CV EN (PDF)' })).toHaveAttribute('href', '/CV_NGUYEN_EN.pdf')
  await expect(footer.getByRole('link', { name: 'CV FR (PDF)' })).toHaveAttribute('href', '/CV_NGUYEN.pdf')
  await expect(footer.getByRole('link', { name: /^GitHub/ })).toHaveAttribute('href', 'https://github.com/minhouuuuuu')
  await expect(footer.getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/nguyen-minh-dev')
  await expect(footer.getByRole('link', { name: /^Instagram/ })).toHaveAttribute('href', 'https://www.instagram.com/nguyen__minh/')
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Nguyễn Minh · Hanoi`)

  await scrollInto(page, 1)
  const { violations } = await new AxeBuilder({ page }).include('.site-footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
})

test('the links take the keyboard focus, visibly', async ({ page }) => {
  await page.goto('/')
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'CV EN (PDF)' })
  await link.focus()
  await expect(link).toBeFocused()
  expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none')
})

test('the French footer is in French', async ({ page }) => {
  await page.goto('/fr')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByRole('navigation', { name: 'Pied de page' }).getByRole('link', { name: 'Projets' })).toHaveAttribute('href', '/fr/work')
  await expect(footer).toContainText('Nguyễn Minh · Hanoï')
})

test('the name stretches with the scroll, without moving the page', async ({ page }) => {
  await page.goto('/')
  await settled(page)
  const height = await pageHeight(page)
  await scrollInto(page, 0.05)
  await expect.poll(() => stretch(page)).toBeLessThan(0.1)
  await scrollInto(page, 0.5)
  await expect.poll(() => stretch(page)).toBeGreaterThan(0.2)
  expect(await stretch(page)).toBeLessThan(0.8)
  await scrollInto(page, 1)
  await expect.poll(() => stretch(page)).toBeCloseTo(1, 2)
  expect(await pageHeight(page)).toBe(height)
})

test('slides aside with the page when the menu opens', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('load')
  await scrollInto(page, 1)
  const footer = page.locator('.site-footer')
  const left = await footer.evaluate((f) => Math.round(f.getBoundingClientRect().left))
  await page.getByRole('button', { name: 'Menu' }).click()
  const dialog = page.getByRole('dialog', { name: 'Menu' })
  const drawerW = await dialog.evaluate((d) => Math.round(d.getBoundingClientRect().width))
  await expect.poll(() => footer.evaluate((f) => Math.round(f.getBoundingClientRect().left))).toBe(left - drawerW)
  await page.keyboard.press('Escape')
  await expect.poll(() => footer.evaluate((f) => getComputedStyle(f).translate)).toBe('none')
})

test('the bottom corners step aside while the letters pass under them', async ({ page }) => {
  await page.goto('/')
  await settled(page)
  const corner = page.locator('.chrome-bl')
  await scrollInto(page, 0.5)
  await expect.poll(() => page.evaluate(() => 'footerUnder' in document.documentElement.dataset)).toBe(true)
  await expect.poll(() => corner.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden')
  // At the very end the letters are above the corners again.
  await scrollInto(page, 1)
  await expect.poll(() => corner.evaluate((el) => getComputedStyle(el).visibility)).toBe('visible')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => page.evaluate(() => 'footerUnder' in document.documentElement.dataset)).toBe(false)
})

test('the name is drawn in relief on the canvas, or stays in ink', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('load')
  await scrollInto(page, 1)
  const footer = page.locator('.site-footer')
  await expect.poll(() => footer.getAttribute('data-relief'), { timeout: 15_000 }).toMatch(/^(ready|off)$/)
  const ink = () => page.locator('.stretch-name-word').evaluate((el) => getComputedStyle(el).color)
  if ((await footer.getAttribute('data-relief')) === 'ready') await expect.poll(ink).toBe('rgba(0, 0, 0, 0)')
  else expect(await ink()).toBe('rgb(14, 14, 12)')
  // The name is read once either way.
  await expect(footer.locator('.stretch-name .sr-only')).toHaveText('Nguyễn Minh')
})

test('the low tier keeps the ink letters', async ({ page }) => {
  await page.goto('/?tier=low')
  await page.waitForLoadState('load')
  await scrollInto(page, 1)
  await expect.poll(() => page.locator('.site-footer').getAttribute('data-relief'), { timeout: 15_000 }).toBe('off')
  expect(await page.locator('.stretch-name-word').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(14, 14, 12)')
})

test('a glow of Vietnamese letters sits behind the name, hidden from screen readers', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('load')
  await scrollInto(page, 1)
  const ascii = page.locator('.footer-ascii')
  await expect(ascii).toHaveAttribute('aria-hidden', 'true')
  await expect.poll(() => ascii.locator('span').count()).toBeGreaterThan(10)
  const text = (await ascii.textContent()) ?? ''
  expect(text).toMatch(/^[ aăâđeêoôơuư]+$/)
  expect(text).toMatch(/[ơưu]/)
  // Each row spans the width of the footer.
  const [rowW, boxW] = await ascii.evaluate((el) => [el.firstElementChild!.getBoundingClientRect().width, el.getBoundingClientRect().width])
  expect(rowW).toBeGreaterThan(boxW * 0.95)
})

test('the pointer scrambles the glow, on a mouse', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'touch screens get the still glow')
  await page.goto('/')
  await page.waitForLoadState('load')
  await scrollInto(page, 1)
  const ascii = page.locator('.footer-ascii')
  await expect.poll(() => ascii.locator('span').count()).toBeGreaterThan(10)
  const still = await ascii.textContent()
  const box = (await page.locator('.site-footer-mark').boundingBox())!
  for (let i = 0; i < 12; i++) await page.mouse.move(box.x + 300 + i * 30, box.y + box.height / 2 + (i % 2) * 20)
  await expect.poll(() => ascii.textContent()).not.toBe(still)
  // Once the pointer leaves and stops, the glow settles back.
  await page.mouse.move(5, 5)
  await expect.poll(() => ascii.textContent(), { timeout: 5_000 }).toBe(still)
})

test('the Backstage button switches the theme and remembers it', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('load')
  const button = page.getByRole('contentinfo').getByRole('button', { name: 'Backstage' })
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('backstage')
  expect(await page.evaluate(() => localStorage.getItem('relief:backstage'))).toBe('1')
  await page.reload()
  await expect(page.getByRole('contentinfo').getByRole('button', { name: 'Backstage' })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('backstage')
  await page.getByRole('contentinfo').getByRole('button', { name: 'Backstage' }).click()
  // The flip (lib/backstage.ts) swaps the theme inside a view transition.
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBeUndefined()
  expect(await page.evaluate(() => localStorage.getItem('relief:backstage'))).toBeNull()
})

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the name stays still, at its end state', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    const band = page.locator('.stretch-name-band').nth(1)
    await scrollInto(page, 0.1)
    await page.waitForTimeout(300)
    const before = await band.evaluate((el) => getComputedStyle(el).transform)
    expect(await stretch(page)).toBe(1)
    await scrollInto(page, 1)
    await page.waitForTimeout(300)
    expect(await band.evaluate((el) => getComputedStyle(el).transform)).toBe(before)
  })

  test('no relief is loaded, and the glow stays still', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await scrollInto(page, 1)
    await page.waitForTimeout(2000)
    expect(await page.locator('.site-footer').getAttribute('data-relief')).toBeNull()
    const ascii = page.locator('.footer-ascii')
    await expect.poll(() => ascii.locator('span').count()).toBeGreaterThan(10)
    const still = await ascii.textContent()
    const box = (await page.locator('.site-footer-mark').boundingBox())!
    for (let i = 0; i < 8; i++) await page.mouse.move(box.x + 300 + i * 30, box.y + box.height / 2)
    await page.waitForTimeout(300)
    expect(await ascii.textContent()).toBe(still)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('shows the name and the links', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    await expect(footer.locator('.stretch-name-word')).toBeVisible()
    await expect(footer.getByRole('link', { name: 'minhstrasbourg@gmail.com' })).toBeVisible()
    expect(await stretch(page)).toBe(1)
    // Nothing to switch without a script, and no glow.
    await expect(footer.getByRole('button', { name: 'Backstage' })).toBeHidden()
    await expect(footer.locator('.footer-ascii')).toBeEmpty()
  })
})
