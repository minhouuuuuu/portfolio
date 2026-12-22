import { expect, test, type Page } from '@playwright/test'

// The seamless showcase (D-048): the parallax list, the page change
// that is not felt, and the loop back from the end of a case study to the
// Proofs. Askar is followed by Brasserie Licorne in the Proofs' order.

const leftovers = '.handoff-sheet, .handoff-title, .handoff-veil, [data-handoff], [data-handoff-pending]'

async function wheelToEnd(page: Page, until: () => boolean, max = 80) {
  await page.mouse.move(200, 200)
  for (let i = 0; i < max && !until(); i++) {
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(60)
  }
}

test('the list moves its media and photo at their own depths', async ({ page }) => {
  await page.goto('/')
  await page.locator('#work-askar').scrollIntoViewIfNeeded()
  await page.mouse.wheel(0, 200)
  await expect(page.locator('#work-askar img')).toHaveAttribute('style', /scale\(1\.12\)/, { timeout: 5_000 })
})

test('opening a Proof lands on the case study with the focus on its heading', async ({ page }) => {
  await page.goto('/')
  await page.locator('#work-askar h3 a').scrollIntoViewIfNeeded()
  await page.locator('#work-askar h3 a').click()
  await expect(page).toHaveURL(/\/work\/askar$/)
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('scrolling past the end of a case study opens the next one, and Back returns', async ({ page }) => {
  await page.goto('/work/askar')
  await page.waitForLoadState('load')
  // The keyboard alone never navigates.
  await page.keyboard.press('End')
  await page.waitForTimeout(1500)
  await expect(page).toHaveURL(/\/work\/askar$/)

  await page.mouse.move(200, 200)
  await page.mouse.wheel(0, -1500)
  await page.waitForTimeout(800)
  await wheelToEnd(page, () => !page.url().endsWith('/work/askar'))
  await expect(page).toHaveURL(/\/work\/brasserie-licorne$/, { timeout: 5_000 })
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  // The next case study opens at its top, the focus on its heading.
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()

  await page.goBack()
  await expect(page).toHaveURL(/\/work\/askar$/)
  // Back to the end of the runway: nothing happens until the reader scrolls up.
  await page.waitForTimeout(1500)
  await expect(page).toHaveURL(/\/work\/askar$/)
})

test('a fast scroll into the loop opens the next case study at its top, and the way back lands on its card', async ({ page }) => {
  await page.goto('/work/askar')
  await page.waitForLoadState('networkidle')
  await page.mouse.move(200, 200)
  // Fast enough that Lenis is still gliding when the page changes.
  for (let i = 0; i < 400 && page.url().endsWith('/work/askar'); i++) {
    await page.mouse.wheel(0, 300)
    await page.waitForTimeout(16)
  }
  await expect(page).toHaveURL(/\/work\/brasserie-licorne$/, { timeout: 5_000 })
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => scrollY)).toBe(0)

  await page.getByRole('link', { name: /Back to the works/i }).click()
  await expect(page).toHaveURL(/\/#work-brasserie-licorne$/)
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await expect(page.locator('#work-brasserie-licorne h3 a')).toBeInViewport()
})

test('the Selected works link goes back to the home, at the next project', async ({ page }) => {
  await page.goto('/work/askar')
  await page.getByRole('link', { name: /Selected works/ }).click()
  await expect(page).toHaveURL(/\/#work-brasserie-licorne$/)
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await expect(page.locator('#work-brasserie-licorne h3 a')).toBeInViewport()
})

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the runway is gone, scrolling never navigates, and the links cross-fade', async ({ page }) => {
    await page.goto('/work/askar')
    await page.waitForLoadState('load')
    await expect(page.locator('.loop-runway')).toBeHidden()
    await wheelToEnd(page, () => false, 40)
    await page.waitForTimeout(800)
    await expect(page).toHaveURL(/\/work\/askar$/)

    await page.getByRole('link', { name: /Selected works/ }).click()
    await expect(page).toHaveURL(/\/#work-brasserie-licorne$/)
    await expect(page.locator('.handoff-sheet, .handoff-title')).toHaveCount(0)
    await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
    await expect(page.locator('[data-proof]').first()).not.toHaveAttribute('style', /transform/)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the end of a case study is plain links', async ({ page }) => {
    await page.goto('/work/askar')
    await expect(page.locator('.loop-runway')).toBeHidden()
    const nav = page.getByRole('navigation', { name: 'Next work' })
    await expect(nav.getByRole('link', { name: /Selected works/ })).toHaveAttribute('href', '/#work-brasserie-licorne')
    await expect(nav.getByRole('link', { name: /BRASSERIE LICORNE/ })).toHaveAttribute('href', '/work/brasserie-licorne')
  })
})
