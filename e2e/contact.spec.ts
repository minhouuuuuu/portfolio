import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Section 08, Contact (slice S10): the email in one click, the CVs in one
// click, the Hanoi clock and the analytics events.

const EMAIL = 'minhstrasbourg@gmail.com'

/** Records the analytics calls: @vercel/analytics keeps a `window.va` it finds. */
async function recordEvents(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { va: (...a: unknown[]) => void; __events: unknown[] }
    w.__events = []
    w.va = (...args: unknown[]) => {
      if (args[0] === 'event') w.__events.push(args[1])
    }
  })
}

const events = (page: Page) => page.evaluate(() => (window as unknown as { __events: { name: string; data?: object }[] }).__events.map(({ name, data }) => ({ name, data })))

test.describe('contact', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await recordEvents(page)
  })

  test('a click copies the email, draws the check and says so', async ({ page }) => {
    await page.goto('/#contact')
    const section = page.locator('#contact')
    const copy = section.locator('a.copy-email')
    await expect(copy).toHaveAttribute('href', `mailto:${EMAIL}`)
    await expect(copy).toHaveAccessibleName(`${EMAIL} (Copy)`)
    await copy.click()
    await expect(copy).toHaveAttribute('data-copied', '')
    await expect(section.locator('[data-copy-status]')).toHaveText('Email address copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL)
    // The page did not leave for the mail app.
    await expect(page).toHaveURL(/\/#contact$/)
    await expect.poll(() => events(page)).toContainEqual({ name: 'contact_click', data: { method: 'copy' } })
    // "Copy" comes back after a while, and the announcement is cleared.
    await expect(copy).not.toHaveAttribute('data-copied', '', { timeout: 5_000 })
    await expect(section.locator('[data-copy-status]')).toHaveText('')
  })

  test('the Copy pill hugs the label it shows', async ({ page }) => {
    await page.goto('/#contact')
    const copy = page.locator('#contact a.copy-email')
    const pill = copy.locator('.copy-email-state')
    const width = () => pill.evaluate((el) => el.getBoundingClientRect().width)
    const label = (cls: string) => pill.locator(cls).evaluate((el) => (el as HTMLElement).offsetWidth)
    await expect.poll(async () => Math.abs((await width()) - (await label('.copy-email-idle')) - 2 * 13.6 - 2)).toBeLessThan(2)
    const idle = await width()
    await copy.click()
    await expect.poll(width).toBeGreaterThan(idle + 10)
  })

  test('the CVs are one click away, in both languages, and the click is counted', async ({ page }) => {
    await page.goto('/')
    const cvs = page.locator('#contact').getByRole('link', { name: /^CV (EN|FR)/ })
    await expect(cvs).toHaveCount(2)
    await expect(cvs.nth(0)).toHaveAttribute('href', '/CV_NGUYEN_EN.pdf')
    await expect(cvs.nth(1)).toHaveAttribute('href', '/CV_NGUYEN.pdf')
    for (const href of ['/CV_NGUYEN_EN.pdf', '/CV_NGUYEN.pdf']) {
      const res = await page.request.get(href)
      expect(res.status()).toBe(200)
      expect(res.headers()['content-type']).toContain('application/pdf')
    }
    // Follow the link without leaving the page: the event fires on click.
    await page.route('**/*.pdf', (route) => route.fulfill({ status: 204 }))
    await cvs.nth(1).click()
    await expect.poll(() => events(page)).toContainEqual({ name: 'cv_download', data: { locale: 'fr' } })
  })

  test('the French page puts the French CV first, with the status and the clock', async ({ page }) => {
    await page.goto('/fr')
    const section = page.locator('#contact')
    await expect(section.getByRole('link', { name: /^CV (EN|FR)/ }).first()).toHaveAttribute('href', '/CV_NGUYEN.pdf')
    await expect(section.getByText('Auparavant chez Izhak Interact · Disponible dès maintenant')).toBeVisible()
    await expect(section.getByText(/^Il est \d\d:\d\d à Hanoï\./)).toBeVisible()
  })

  test('shows the status, the time in Hanoi and the socials', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('#contact')
    await expect(section.getByText('Previously at Izhak Interact · Available now')).toBeVisible()
    await expect(section.getByText(/^It's \d\d:\d\d in Hanoi\. I usually reply within 24 hours\.$/)).toBeVisible()
    for (const name of ['GitHub', 'LinkedIn', 'Instagram']) await expect(section.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible()
    await expect(section.getByRole('link', { name: 'Open in your mail app' })).toHaveAttribute('href', `mailto:${EMAIL}`)
  })

  test('has no axe violations, copied or not', async ({ page }) => {
    await page.goto('/#contact')
    const axe = () => new AxeBuilder({ page }).include('#contact').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect((await axe()).violations.map((v) => v.id)).toEqual([])
    await page.locator('#contact a.copy-email').click()
    await expect(page.locator('#contact a.copy-email')).toHaveAttribute('data-copied', '')
    expect((await axe()).violations.map((v) => v.id)).toEqual([])
  })

  test('copies from the keyboard', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium')
    await page.goto('/#contact')
    const copy = page.locator('#contact a.copy-email')
    await copy.focus()
    await page.keyboard.press('Enter')
    await expect(copy).toHaveAttribute('data-copied', '')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL)
  })
})

test.describe('contact under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the check is there at once', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/#contact')
    const copy = page.locator('#contact a.copy-email')
    await copy.click()
    await expect(copy).toHaveAttribute('data-copied', '')
    const path = copy.locator('.copy-email-done path')
    expect(await path.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s')
    expect(await path.evaluate((el) => getComputedStyle(el).strokeDashoffset)).toBe('0px')
  })
})

test.describe('contact without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the email is a mailto link, the CVs are plain links, the sentence needs no clock', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('#contact')
    const email = section.getByRole('link', { name: EMAIL, exact: true })
    await expect(email).toHaveAttribute('href', `mailto:${EMAIL}`)
    // No "Copy" promise when nothing can copy.
    await expect(section.locator('.copy-email-state')).toBeHidden()
    await expect(section.getByRole('link', { name: /^CV EN/ })).toHaveAttribute('href', '/CV_NGUYEN_EN.pdf')
    await expect(section.getByRole('link', { name: /^CV FR/ })).toHaveAttribute('href', '/CV_NGUYEN.pdf')
    await expect(section.getByText('I live in Hanoi (GMT+7). I usually reply within 24 hours.')).toBeVisible()
  })
})
