import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Slice S4: the full and short case-study templates, their structured data,
// the Next work and the old /projects URLs.

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('the full template has its sections, figures and code excerpt', async ({ page }) => {
  await page.goto('/work/brasserie-licorne')
  for (const id of ['brief', 'craft', 'engineering', 'numbers']) {
    await expect(page.locator(`section[aria-labelledby="${id}-title"]`), id).toHaveCount(1)
  }
  const figures = page.locator('section[aria-labelledby="numbers-title"] dd, section[aria-labelledby="numbers-title"] li')
  expect(await figures.count()).toBeGreaterThan(0)
  await expect(page.locator('figure pre code, figure pre').first()).toContainText('strpos')
})

test('a case study opens on the role, the problem and the result; figures cite public sources only', async ({ page }) => {
  await page.goto('/work/wattwiller')
  await expect(page.locator('.case-gist dt')).toHaveText(['Role', 'Problem', 'Result'])
  await expect(page.locator('section[aria-labelledby="numbers-title"]')).toContainText(/Source/i)
  // The CV is no longer on the site (D-067): its figures stand without it.
  await page.goto('/work/brasserie-licorne')
  await expect(page.locator('section[aria-labelledby="numbers-title"]')).not.toContainText(/Source|CV,/)
})

test('the short template keeps to the pictures and the facts', async ({ page }) => {
  await page.goto('/work/salpa')
  await expect(page.locator('h1')).toHaveText('SALPA')
  await expect(page.locator('section[aria-labelledby="brief-title"]')).toHaveCount(0)
})

test('the case study describes itself as a CreativeWork by the site owner', async ({ request }) => {
  const html = await (await request.get('/work/askar')).text()
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([^<]+)<\/script>/g)].map((m) => JSON.parse(m[1]))
  const work = blocks.flatMap((b) => (b['@graph'] ?? [b]) as Record<string, unknown>[]).find((b) => b['@type'] === 'CreativeWork')
  expect(work).toBeTruthy()
  expect(work!.name).toBe('ASKAR')
  expect(work!.url).toBe('https://nguyen-minh.dev/work/askar')
  expect(html).toContain('/og/work-askar.jpg')
})

test('Next work leads to the next project, and the last to the first', async ({ page }) => {
  await page.goto('/work/brasserie-licorne')
  const next = page.getByRole('navigation', { name: 'Next work' })
  await next.getByRole('link', { name: /OUR FUTURE/ }).click()
  await expect(page).toHaveURL(/\/work\/our-future$/)
  await page.goto('/fr/work/art')
  await expect(page.getByRole('navigation', { name: 'Projet suivant' }).getByRole('link', { name: /ASKAR/ }).first()).toHaveAttribute(
    'href',
    '/fr/work/askar',
  )
})

for (const path of ['/work/wattwiller', '/work/salpa', '/fr/work/filedrop']) {
  test(`${path} has no axe violations`, async ({ page }) => {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the case study reads in full', async ({ page }) => {
    await page.goto('/work/wattwiller')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('section[aria-labelledby="engineering-title"]')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Next work' }).getByRole('link').first()).toBeVisible()
  })
})

test('the old /projects URLs redirect permanently to pages that exist', async ({ request }) => {
  for (const slug of ['askar', 'brasserie-licorne', 'filedrop', 'wattwiller']) {
    const res = await request.get(`/projects/${slug}`, { maxRedirects: 0 })
    expect(res.status(), slug).toBe(308)
    const to = new URL(res.headers().location, 'http://x').pathname
    expect(to, slug).toBe(`/work/${slug}`)
    expect((await request.get(to)).status(), to).toBe(200)
  }
})
