import { expect, test, type Page } from '@playwright/test'

// The seamless showcase (D-NEXT-showcase): the parallax list, the page change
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
  await page.locator('#proof-askar').scrollIntoViewIfNeeded()
  await page.mouse.wheel(0, 200)
  await expect(page.locator('#proof-askar img')).toHaveAttribute('style', /scale\(1\.12\)/, { timeout: 5_000 })
})

test('opening a Proof lands on the case study with the focus on its heading', async ({ page }) => {
  await page.goto('/')
  await page.locator('#proof-askar h3 a').scrollIntoViewIfNeeded()
  await page.locator('#proof-askar h3 a').click()
  await expect(page).toHaveURL(/\/work\/askar$/)
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('scrolling past the end of a case study loops back to the next Proof, and Back returns', async ({ page }) => {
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
  await expect(page).toHaveURL(/\/#proof-brasserie-licorne$/, { timeout: 5_000 })
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await expect(page.locator('#proof-brasserie-licorne h3 a')).toBeInViewport()
  await expect(page.locator('#proof-brasserie-licorne h3 a')).toBeFocused()

  await page.goBack()
  await expect(page).toHaveURL(/\/work\/askar$/)
  // Back to the end of the runway: nothing happens until the reader scrolls up.
  await page.waitForTimeout(1500)
  await expect(page).toHaveURL(/\/work\/askar$/)
})

test('the All Proofs link does the same in one click', async ({ page }) => {
  await page.goto('/work/askar')
  await page.getByRole('link', { name: /All Proofs/ }).click()
  await expect(page).toHaveURL(/\/#proof-brasserie-licorne$/)
  await expect(page.locator(leftovers)).toHaveCount(0, { timeout: 5_000 })
  await expect(page.locator('#proof-brasserie-licorne h3 a')).toBeInViewport()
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

    await page.getByRole('link', { name: /All Proofs/ }).click()
    await expect(page).toHaveURL(/\/#proof-brasserie-licorne$/)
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
    const nav = page.getByRole('navigation', { name: 'Next proof' })
    await expect(nav.getByRole('link', { name: /All Proofs/ })).toHaveAttribute('href', '/#proof-brasserie-licorne')
    await expect(nav.getByRole('link', { name: /BRASSERIE LICORNE/ })).toHaveAttribute('href', '/work/brasserie-licorne')
  })
})
