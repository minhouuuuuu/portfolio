import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Backstage (slice S12): key B or the button, kept across reloads and put
// back before the first paint, AA in its colours, a cross-fade under reduced
// motion.

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme ?? null)

/** The animations of the view transition while it runs: name and duration. */
const flipAnimations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => (a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith('::view-transition'))
      .map((a) => ({
        pseudo: (a.effect as KeyframeEffect).pseudoElement,
        name: (a as CSSAnimation).animationName,
        duration: Number(a.effect!.getTiming().duration),
      })),
  )

test('B turns Backstage on and off, and the button follows', async ({ page }) => {
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Backstage' })
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await page.locator('body').press('b')
  await expect.poll(() => theme(page)).toBe('backstage')
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.backstage-hud')).toBeAttached()
  await expect(page.locator('.backstage-hud')).toHaveAttribute('aria-hidden', 'true')
  // Wait for the flip to end, or the next press is ignored.
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.flip ?? null)).toBeNull()
  await page.locator('body').press('b')
  await expect.poll(() => theme(page)).toBeNull()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.backstage-hud')).not.toBeAttached()
})

test('typing B in a field does not toggle it', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const input = document.createElement('input')
    input.id = 'probe'
    input.setAttribute('aria-label', 'probe')
    document.querySelector('main')!.prepend(input)
  })
  await page.locator('#probe').press('b')
  await page.waitForTimeout(300)
  expect(await theme(page)).toBeNull()
})

test('the button toggles it too, and the choice survives a reload with no flash', async ({ page }) => {
  // Before any script of the page: what the first frame will show.
  await page.addInitScript(() => {
    requestAnimationFrame(() => {
      ;(window as unknown as { __firstFrame: unknown }).__firstFrame = {
        theme: document.documentElement.dataset.theme ?? null,
        background: getComputedStyle(document.body).backgroundColor,
      }
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Backstage' }).click()
  await expect.poll(() => theme(page)).toBe('backstage')
  expect(await page.evaluate(() => localStorage.getItem('relief:backstage'))).toBe('1')
  await page.reload()
  const first = await (await page.waitForFunction(() => (window as unknown as { __firstFrame?: unknown }).__firstFrame)).jsonValue()
  expect(first).toEqual({ theme: 'backstage', background: 'rgb(5, 5, 5)' })
  await expect(page.locator('.backstage-hud')).toBeAttached()
  // Another page of the site keeps it too.
  await page.goto('/fr')
  expect(await theme(page)).toBe('backstage')
})

test('the plate flips on ease.page within 900 ms', async ({ page }) => {
  await page.goto('/')
  await page.locator('body').press('b')
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.flip ?? null)).toBe('in')
  // The animations start once both pictures of the page are taken.
  await expect.poll(async () => (await flipAnimations(page)).filter((a) => a.name.startsWith('plate-')).map((a) => a.name).sort()).toEqual(['plate-away', 'plate-round'])
  const plates = (await flipAnimations(page)).filter((a) => a.name.startsWith('plate-'))
  for (const a of plates) expect(a.duration).toBeLessThanOrEqual(900)
})

test('under reduced motion it cross-fades', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('body').press('b')
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.flip ?? null)).toBe('fade')
  await expect.poll(async () => (await flipAnimations(page)).length).toBeGreaterThan(0)
  const anims = await flipAnimations(page)
  expect(anims.some((a) => a.name.startsWith('plate-'))).toBe(false)
  for (const a of anims) expect(a.duration).toBeLessThanOrEqual(320)
  await expect.poll(() => theme(page)).toBe('backstage')
})

test('Backstage has no axe violations, AA contrast included', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('relief:backstage', '1'))
  for (const path of ['/', '/work', '/lab']) {
    await page.goto(path)
    expect(await theme(page)).toBe('backstage')
    await page.waitForTimeout(1500)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
  }
})
