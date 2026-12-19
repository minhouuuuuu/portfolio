import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// The footer (slice S11, D-NEXT-footer): the links, and the name whose
// capitals stretch down as the page reaches its end.

const stretch = (page: Page) =>
  page.locator('.stretch-name').evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--stretch')))
const pageHeight = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight)

/** Scrolls to `share` of the way from the name entering the viewport to the bottom of the page. */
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
  await page.waitForLoadState('load')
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
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('shows the name and the links', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    await expect(footer.locator('.stretch-name-word')).toBeVisible()
    await expect(footer.getByRole('link', { name: 'minhstrasbourg@gmail.com' })).toBeVisible()
    expect(await stretch(page)).toBe(1)
  })
})
