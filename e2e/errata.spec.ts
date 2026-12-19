import { expect, test } from '@playwright/test'

// 05, the Errata: four cards in the server HTML, each with its printer's
// correction already drawn, and its link to the page that tells it in full.

const targets = ['/work/brasserie-licorne', '/lab#decorative-map', '/lab#lazymotion', '/work/filedrop']

test('the server HTML holds the four errata, their marks and their links', async ({ request }) => {
  const html = await (await request.get('/')).text()
  for (const title of ['I deleted', 'The profiler blamed', ' made my bundle bigger', 'A security test I’d'])
    expect(html).toContain(title)
  expect(html.match(/data-mark=""/g)).toHaveLength(4)
  for (const href of targets) expect(html).toContain(`href="${href}"`)
})

test('the French home links to the French pages', async ({ request }) => {
  const html = await (await request.get('/fr')).text()
  expect(html).toContain('Ce que j’ai supprimé, annulé ou raté')
  for (const href of targets) expect(html).toContain(`href="/fr${href}"`)
})

test('each link leads to a page that exists, the notes to their anchor', async ({ page, request }) => {
  for (const href of targets) {
    const [path, hash] = href.split('#')
    expect((await request.get(path)).status(), href).toBe(200)
    if (!hash) continue
    await page.goto(path)
    await expect(page.locator(`#${hash}`)).toBeVisible()
  }
})

test('the marks draw themselves as the cards enter', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('load')
  const mark = page.locator('#errata [data-mark]').first()
  await expect(mark).toHaveAttribute('data-mark', 'armed')
  await mark.scrollIntoViewIfNeeded()
  await page.evaluate(() => scrollBy(0, innerHeight * 0.3))
  // 'on' while drawing, then back to the server's plain state.
  await expect(mark).toHaveAttribute('data-mark', '', { timeout: 5000 })
  const offset = await mark.locator('path').first().evaluate((p) => getComputedStyle(p).strokeDashoffset)
  expect(parseFloat(offset)).toBe(0)
})

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the marks are drawn from the start', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.waitForTimeout(300)
    for (const mark of await page.locator('#errata [data-mark]').all()) {
      await expect(mark).toHaveAttribute('data-mark', '')
      const offset = await mark.locator('path').first().evaluate((p) => getComputedStyle(p).strokeDashoffset)
      expect(parseFloat(offset)).toBe(0)
    }
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the cards and their marks are there', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 3, name: /LazyMotion made my bundle bigger/ })).toBeVisible()
    await expect(page.locator('#errata svg path')).toHaveCount(6)
  })
})
