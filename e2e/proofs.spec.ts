import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Slice S3: the Foreword, the Proofs, the minimal case study and the handoff
// between them (D-038).

const SLUGS = ['art', 'wattwiller', 'askar', 'brasserie-licorne', 'salpa', 'our-future']
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const proofLink = (page: Page, slug: string) => page.locator(`#proof-${slug} h3 a`)

test('the server HTML holds the Foreword and the six Proofs in order, with their pictures', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('From the scroll animation to the cron job.')
  expect(html).toContain('id="foreword"')
  expect(html).toContain('id="work"')
  expect(html).toContain('id="projects"')
  const order = SLUGS.map((s) => html.indexOf(`id="proof-${s}"`))
  expect(order.every((i) => i > 0)).toBe(true)
  expect([...order].sort((a, b) => a - b)).toEqual(order)
  for (const s of SLUGS) expect(html).toContain(`href="/work/${s}"`)
})

test('a Proof opens its case study in one click, and Back returns to the card', async ({ page }) => {
  await page.goto('/')
  const link = proofLink(page, 'askar')
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await expect(page).toHaveURL(/\/work\/askar$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ASKAR')
  // The sheet has landed and handed over to the page's own picture.
  await expect(page.locator('.handoff-sheet')).toHaveCount(0, { timeout: 5_000 })
  await expect(page.locator('[data-handoff]')).toHaveCount(0)

  await page.getByRole('link', { name: /Back to Proofs/ }).click()
  await expect(page).toHaveURL(/\/(#proof-askar)?$/)
  await expect(page.locator('.handoff-sheet')).toHaveCount(0, { timeout: 5_000 })
  await expect(proofLink(page, 'askar')).toBeInViewport()
})

test('the browser Back button returns from a case study without leaving a sheet behind', async ({ page }) => {
  await page.goto('/')
  await proofLink(page, 'wattwiller').scrollIntoViewIfNeeded()
  await proofLink(page, 'wattwiller').click()
  await expect(page).toHaveURL(/\/work\/wattwiller$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.handoff-sheet')).toHaveCount(0, { timeout: 5_000 })
  await expect(page.locator('[data-handoff]')).toHaveCount(0)
})

test.describe('with WebGL', () => {
  test('prints the Proofs on the stage, then hands the box to the canvas', async ({ page }) => {
    await page.goto('/')
    const hero = page.locator('.hero')
    await expect(hero).toHaveAttribute('data-relief', /^(ready|off)$/, { timeout: 15_000 })
    test.skip((await hero.getAttribute('data-relief')) === 'off', 'this machine draws without a GPU')
    await page.locator('#proof-art').scrollIntoViewIfNeeded()
    await expect(page.locator('#proof-art [data-plane]')).toHaveAttribute('data-print', 'gl', { timeout: 10_000 })
    // Still one canvas for the whole site.
    await expect(page.locator('canvas')).toHaveCount(1)
  })
})

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('shows the photos as they are, without parallax or print', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.locator('#proof-askar').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1500)
    await expect(page.locator('[data-print]')).toHaveCount(0)
    await expect(page.locator('#proof-askar img')).toBeVisible()
    expect(await page.locator('[data-proof]').evaluateAll((els) => els.map((e) => (e as HTMLElement).style.transform).filter(Boolean))).toEqual([])
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the Foreword, the pictures and the links are all there', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'From the scroll animation to the cron job.' })).toBeVisible()
    for (const s of SLUGS) await expect(proofLink(page, s)).toHaveAttribute('href', `/work/${s}`)
    const photo = page.locator('#proof-wattwiller img')
    await photo.scrollIntoViewIfNeeded()
    await expect(photo).toBeVisible()
    expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
  })
})

for (const { path, lang, title } of [
  { path: '/work/askar', lang: 'en', title: 'ASKAR' },
  { path: '/fr/work/brasserie-licorne', lang: 'fr', title: 'BRASSERIE LICORNE' },
  { path: '/work/our-future', lang: 'en', title: 'OUR FUTURE' },
]) {
  test.describe(`case study ${path}`, () => {
    test('is in the server HTML with its alternates', async ({ request }) => {
      const res = await request.get(path)
      expect(res.status()).toBe(200)
      const html = await res.text()
      expect(html).toContain(`<html lang="${lang}"`)
      expect(html).toMatch(new RegExp(`<h1[^>]*>${title}</h1>`))
      const bare = path.replace(/^\/fr/, '')
      expect(html).toContain(`<link rel="alternate" hrefLang="fr" href="https://nguyen-minh.dev/fr${bare}"`)
    })

    test('has no axe violations', async ({ page }) => {
      await page.goto(path)
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
    })
  })
}

test('a row project has no page', async ({ request }) => {
  expect((await request.get('/work/grilli')).status()).toBe(404)
})
