import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// The fixed chrome (slice S1): skip link, menu drawer, language link, cursor.

test('the skip link is the first stop and lands on the content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test.describe('the menu', () => {
  test('opens from the keyboard, keeps the focus inside, and gives it back on Esc', async ({ page }) => {
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Menu' })
    await button.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    await expect(dialog).toBeVisible()
    // Once round the sheet and over the edge, both ways.
    const stops = await dialog.locator('a[href], button:not(:disabled)').count()
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i <= stops; i++) {
        await page.keyboard.press(key)
        expect(await page.evaluate(() => !!document.activeElement?.closest('dialog')), `${key} ${i}`).toBe(true)
      }
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(button).toBeFocused()
  })

  test('closes with its button and when a link is followed', async ({ page }) => {
    await page.goto('/')
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    await page.getByRole('button', { name: 'Menu' }).click()
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).toBeHidden()
    await page.getByRole('button', { name: 'Menu' }).click()
    await dialog.getByRole('link', { name: 'About' }).click()
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/\/#about$/)
  })

  test('has the links, the email and the CVs, without axe violations', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    for (const name of ['Work', 'Lab', 'About', 'Contact']) await expect(dialog.getByRole('link', { name, exact: true })).toBeVisible()
    await expect(dialog.getByRole('link', { name: 'minhstrasbourg@gmail.com' })).toHaveAttribute('href', 'mailto:minhstrasbourg@gmail.com')
    await expect(dialog.getByRole('link', { name: 'CV EN (PDF)' })).toHaveAttribute('href', '/CV_NGUYEN_EN.pdf')
    await expect(dialog.getByRole('link', { name: 'CV FR (PDF)' })).toHaveAttribute('href', '/CV_NGUYEN.pdf')
    // Let the sheet finish arriving before axe reads the colours.
    await page.waitForTimeout(1000)
    const { violations } = await new AxeBuilder({ page }).include('#site-menu').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
  })

  test('pushes the page aside, holds it still and inert, and brings it back', async ({ page }, info) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.evaluate(() => window.scrollTo(0, 600))
    await page.waitForFunction(() => Math.round(scrollY) === 600)
    const button = page.getByRole('button', { name: 'Menu' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toHaveAttribute('aria-controls', 'site-menu')
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    // Focus starts on Close, at the place "Menu" was.
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
    // Once settled, the page sits a drawer's width to the left, and the drawer's right edge is the window's.
    const drawerW = await dialog.evaluate((d) => d.getBoundingClientRect().width)
    await expect.poll(() => page.locator('#main').evaluate((m) => Math.round(m.getBoundingClientRect().left))).toBe(-Math.round(drawerW))
    await expect.poll(() => dialog.evaluate((d) => Math.round(d.getBoundingClientRect().right))).toBe(page.viewportSize()!.width)
    // The page behind takes no focus, and the wheel does not scroll it.
    await page.locator('#main a').first().evaluate((a: HTMLElement) => a.focus())
    expect(await page.evaluate(() => !!document.activeElement?.closest('#main'))).toBe(false)
    await page.mouse.wheel(0, 800)
    await page.waitForTimeout(300)
    expect(Math.round(await page.evaluate(() => scrollY))).toBe(600)
    // Half the window on desktop: a click on the dimmed page closes. Full width on phones: Esc.
    if (info.project.name === 'desktop') {
      expect(Math.round(drawerW)).toBe(720)
      await page.mouse.click(200, 450)
    } else {
      expect(Math.round(drawerW)).toBe(page.viewportSize()!.width)
      await page.keyboard.press('Escape')
    }
    await expect(dialog).toBeHidden()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect.poll(() => page.locator('#main').evaluate((m) => getComputedStyle(m).translate)).toBe('none')
    expect(Math.round(await page.evaluate(() => scrollY))).toBe(600)
  })

  test('a hovered link rises in relief, lit from the pointer', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'no hover on touch screens')
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.getByRole('button', { name: 'Menu' }).click()
    const link = page.locator('.menu-link').first()
    await page.waitForTimeout(900)
    expect(await link.evaluate((el) => getComputedStyle(el).textShadow)).toBe('none')
    const box = (await link.boundingBox())!
    await page.mouse.move(box.x + 10, box.y + 10)
    await expect.poll(() => link.evaluate((el) => getComputedStyle(el).textShadow)).not.toBe('none')
    // The light comes from the pointer, at the top left: the shadow falls to the bottom right.
    expect(Number(await link.evaluate((el) => el.style.getPropertyValue('--lamp-x')))).toBeGreaterThan(0)
  })

  test.describe('under reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })

    test('fades in without moving the page', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Menu' }).click()
      const dialog = page.getByRole('dialog', { name: 'Menu' })
      await expect(dialog).toBeVisible()
      await page.waitForTimeout(400)
      expect(await page.locator('#main').evaluate((m) => getComputedStyle(m).translate)).toBe('none')
      expect(await dialog.evaluate((d) => getComputedStyle(d).opacity)).toBe('1')
    })
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('is replaced by visible links', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
      const nav = page.getByRole('navigation', { name: 'Main' })
      for (const name of ['Work', 'Lab', 'About', 'Contact']) await expect(nav.getByRole('link', { name, exact: true })).toBeVisible()
    })
  })
})

test('the language link leads to the same page and keeps the anchor', async ({ page }) => {
  await page.goto('/')
  const fr = page.getByRole('link', { name: 'FR (Français)' })
  await expect(fr).toHaveAttribute('href', '/fr')
  await expect(fr).toHaveAttribute('hreflang', 'fr')
  // Once hydrated: Next then rewrites the URL it was served, and drops an
  // anchor set between the load event and that moment.
  await expect(page.locator('.hero-press')).toBeAttached()
  await page.evaluate(() => (location.hash = 'contact'))
  await expect(fr).toHaveAttribute('href', '/fr#contact')
  await fr.click()
  await expect(page).toHaveURL(/\/fr#contact$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.getByRole('link', { name: 'EN (English)' })).toHaveAttribute('href', '/#contact')
})

test.describe('the ink cursor', () => {
  test('follows a mouse, and stays away from touch screens', async ({ page }, info) => {
    await page.goto('/')
    await page.waitForLoadState('load')
    if (info.project.name === 'mobile') {
      await page.touchscreen.tap(200, 400)
      await expect(page.locator('.ink-cursor')).toHaveCount(0)
      return
    }
    // The cursor exists once the page has hydrated; moves before that are the system's.
    await expect(page.locator('.ink-cursor')).toHaveCount(1)
    await page.mouse.move(600, 400)
    await expect(page.locator('.ink-cursor')).toHaveAttribute('data-visible', 'true')
    await expect(page.locator('html')).toHaveClass(/\bink-cursor-on\b/)
  })

  test.describe('under reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })

    test('is not there', async ({ page }) => {
      await page.goto('/')
      await page.mouse.move(600, 400)
      await page.waitForTimeout(300)
      await expect(page.locator('.ink-cursor')).toHaveCount(0)
    })
  })
})
