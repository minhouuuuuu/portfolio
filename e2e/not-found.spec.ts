import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// The 404 "Erratum" (slice S11): the headline printed out of register, the
// way back, in English or in French from the path.

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']

test('an unknown address is a 404 in English, with the way back', async ({ page }) => {
  const res = await page.goto('/this/was/never/printed')
  expect(res?.status()).toBe(404)
  await expect(page).toHaveTitle('Erratum | Nguyễn Minh')
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('This page was never printed.')
  const nav = page.getByRole('navigation', { name: 'Pages' })
  await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/work')
  await expect(nav.getByRole('link', { name: 'Lab' })).toHaveAttribute('href', '/lab')
  // The French page is in the HTML, but hidden.
  await expect(page.getByText('Cette page n’a jamais été imprimée.').last()).toBeHidden()
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
})

test('under /fr it is in French', async ({ page }) => {
  const res = await page.goto('/fr/jamais-imprimee')
  expect(res?.status()).toBe(404)
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('fr')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Cette page n’a jamais été imprimée.')
  const nav = page.getByRole('navigation', { name: 'Pages' })
  await expect(nav.getByRole('link', { name: 'Accueil' })).toHaveAttribute('href', '/fr')
  await expect(nav.getByRole('link', { name: 'Projets' })).toHaveAttribute('href', '/fr/work')
  await expect(nav.getByRole('link', { name: 'Lab' })).toHaveAttribute('href', '/fr/lab')
})

test('the headline is one text, its colour plates out of register', async ({ page }) => {
  await page.goto('/nope')
  const h1 = page.getByRole('heading', { level: 1 })
  // Read once: the plates under the ink are hidden from screen readers.
  expect(await h1.evaluate((el) => [...el.querySelectorAll('[aria-hidden="true"]')].length)).toBe(2)
  const offset = await page.locator('section[lang="en"] .plate-seal').evaluate((el) => getComputedStyle(el).translate)
  expect(offset).not.toBe('none')
  expect(offset).not.toBe('0px')
})

test('a mouse pulls the plates further apart', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'no pointer to follow on touch screens')
  await page.goto('/nope')
  const seal = page.locator('section[lang="en"] .plate-seal')
  const before = await seal.evaluate((el) => getComputedStyle(el).translate)
  await page.mouse.move(1400, 880)
  await expect.poll(() => seal.evaluate((el) => getComputedStyle(el).translate)).not.toBe(before)
})

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the plates stay put', async ({ page }) => {
    await page.goto('/nope')
    const seal = page.locator('section[lang="en"] .plate-seal')
    const before = await seal.evaluate((el) => getComputedStyle(el).translate)
    await page.mouse.move(1400, 880)
    await page.waitForTimeout(300)
    expect(await seal.evaluate((el) => getComputedStyle(el).translate)).toBe(before)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('shows both languages, English first', async ({ page }) => {
    await page.goto('/fr/nope')
    const headings = page.getByRole('heading', { level: 1 })
    await expect(headings).toHaveCount(2)
    await expect(headings.first()).toHaveAccessibleName('This page was never printed.')
    await expect(headings.last()).toHaveAccessibleName('Cette page n’a jamais été imprimée.')
  })
})
