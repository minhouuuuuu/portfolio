import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Slice S5: the Index at /work, its filters with and without JavaScript, the
// layout switch and the picture that trails the pointer.

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const shownRows = (page: Page) => page.locator('.index-row:visible')
// The titles as seen: the screen-reader hint of an external link left out.
const titles = async (page: Page) => (await shownRows(page).locator('h3').allTextContents()).map((s) => s.replace(/\(.*\)/, '').trim())

test('the server HTML holds every project, by year, with the filters and their counts', async ({ request }) => {
  const html = await (await request.get('/work')).text()
  for (const title of ['ASKAR', 'OUR FUTURE', 'BRASSERIE LICORNE', 'SALPA', 'FILEDROP', 'ART', 'WATTWILLER', 'EPIC SAAS', 'GRILLI']) {
    expect(html).toContain(title)
  }
  expect(html).toMatch(/href="#client"[^>]*>.*?4/)
  expect(html).toContain('<link rel="alternate" hrefLang="fr" href="https://nguyen-minh.dev/fr/work"')
})

test('Lab lists the experiments, which open in the Press Room', async ({ page }) => {
  await page.goto('/work')
  await page.locator('[data-pill="lab"]').click()
  await expect(shownRows(page)).toHaveCount(7)
  await expect(page.locator('[data-index-status]')).toHaveText('7 projects shown')
  await page.getByRole('link', { name: 'Crystal Morphing' }).click()
  await expect(page).toHaveURL(/\/lab\/donut$/)
})

test('a project is two clicks from the home, through See all work', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /See all work/ }).first().click()
  await expect(page).toHaveURL(/\/work$/)
  await page.getByRole('link', { name: 'SALPA' }).click()
  await expect(page).toHaveURL(/\/work\/salpa$/)
  await expect(page.locator('h1')).toHaveText('SALPA')
})

test('a filter shows its projects in place, and says how many', async ({ page }) => {
  await page.goto('/work')
  await expect(shownRows(page)).toHaveCount(16)
  const y = await page.evaluate(() => scrollY)
  await page.locator('[data-pill="personal"]').click()
  await expect(shownRows(page)).toHaveCount(2)
  expect(await titles(page)).toEqual(['OUR FUTURE', 'ART'])
  await expect(page.locator('[data-pill="personal"]')).toHaveAttribute('aria-current', 'true')
  await expect(page.locator('[data-index-status]')).toHaveText('2 projects shown')
  await expect(page).toHaveURL(/\/work#personal$/)
  expect(await page.evaluate(() => scrollY)).toBe(y)
  await page.locator('[data-pill="all"]').click()
  await expect(shownRows(page)).toHaveCount(16)
  await expect(page).toHaveURL(/\/work$/)
})

test('a filter in the address is applied on arrival', async ({ page }) => {
  await page.goto('/fr/work#archive')
  expect(await titles(page)).toEqual(['GRILLI'])
  await expect(page.locator('[data-pill="archive"]')).toHaveAttribute('aria-current', 'true')
})

test('the layout switches between List and Grid', async ({ page }) => {
  await page.goto('/work')
  const grid = page.getByRole('button', { name: 'Grid' })
  await grid.click()
  await expect(grid).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.index-row[data-thumb="askar"] .index-media img')).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
})

test('a project without a page links to its live site in a new tab', async ({ page }) => {
  await page.goto('/work')
  const link = page.locator('.index-row', { hasText: 'GRILLI' }).getByRole('link')
  await expect(link).toHaveAttribute('href', /^https:\/\/nguyen-minh-restaurant\.vercel\.app\/?$/)
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAccessibleName(/GRILLI.*another site/)
})

for (const path of ['/work', '/fr/work']) {
  test(`${path} has no axe violations`, async ({ page }) => {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
  })
}

test.describe('the trailing picture', () => {
  test('follows a mouse over a row, in the List layout only', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'mouse only')
    await page.goto('/work')
    const thumb = page.locator('.index-thumb')
    const row = page.locator('.index-row[data-thumb="wattwiller"]')
    await row.scrollIntoViewIfNeeded()
    const box = (await row.boundingBox())!
    await page.mouse.move(box.x + 40, box.y + box.height / 2)
    await page.mouse.move(box.x + 200, box.y + box.height / 2, { steps: 5 })
    await expect.poll(async () => Number(await thumb.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.9)
    await expect(thumb.locator('[data-thumb-slug="wattwiller"]')).toHaveAttribute('data-on', 'true')
    await page.mouse.move(5, 5)
    await expect.poll(async () => Number(await thumb.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(0.05)
  })

  test.describe('under reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })

    test('stays away', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'mouse only')
      await page.goto('/work')
      const row = page.locator('.index-row[data-thumb="askar"]')
      const box = (await row.boundingBox())!
      await page.mouse.move(box.x + 40, box.y + box.height / 2)
      await page.mouse.move(box.x + 200, box.y + box.height / 2, { steps: 5 })
      await page.waitForTimeout(500)
      expect(Number(await page.locator('.index-thumb').evaluate((el) => getComputedStyle(el).opacity))).toBe(0)
    })
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the filters are links that still filter', async ({ page }) => {
    await page.goto('/work')
    await expect(shownRows(page)).toHaveCount(16)
    await page.locator('[data-pill="engineering"]').click()
    expect(await titles(page)).toEqual(['OUR FUTURE', 'FILEDROP', 'EPIC SAAS'])
    await page.locator('[data-pill="client"]').click()
    await expect(shownRows(page)).toHaveCount(4)
    await page.locator('[data-pill="all"]').click()
    await expect(shownRows(page)).toHaveCount(16)
  })

  test('the layout switch is not offered', async ({ page }) => {
    await page.goto('/work')
    await expect(page.locator('.index-views')).toBeHidden()
  })
})
