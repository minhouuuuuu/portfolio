import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// The home as visitors and crawlers get it: server HTML, metadata,
// accessibility, and the page with JavaScript off.

const homes = [
  { path: '/', lang: 'en', role: 'Web & 3D Engineer · Hanoi', line: 'I build web and 3D products, and help teams deliver them.' },
  { path: '/fr', lang: 'fr', role: 'Développeur web & 3D · Hanoï', line: 'Je conçois des produits web et 3D, et j’aide les équipes à les livrer.' },
] as const

for (const { path, lang, role, line } of homes) {
  test.describe(`home ${lang}`, () => {
    test('the server HTML holds the name, the role and the metadata', async ({ request }) => {
      const html = await (await request.get(path)).text()
      expect(html).toMatch(/<h1[^>]*>[\s\S]*Nguyễn[\s\S]*Minh[\s\S]*<\/h1>/)
      expect(html).toContain(role.replace('&', '&amp;'))
      expect(html).toContain(line)
      expect(html).toContain('<link rel="canonical" href="https://nguyen-minh.dev' + (lang === 'fr' ? '/fr' : '') + '"')
      for (const [hreflang, href] of [
        ['en', 'https://nguyen-minh.dev'],
        ['fr', 'https://nguyen-minh.dev/fr'],
        ['x-default', 'https://nguyen-minh.dev'],
      ])
        expect(html).toContain(`<link rel="alternate" hrefLang="${hreflang}" href="${href}"`)
      expect(html).not.toMatch(/name="robots" content="[^"]*noindex/)
      expect(html).toMatch(/<meta name="description" content="[^"]+"/)
    })

    test('says how Minh delivers right after the Foreword, and nothing about looking for a job or a CV', async ({ request }) => {
      const html = await (await request.get(path)).text()
      const order = ['foreword', 'delivery', 'work', 'press-room', 'errata'].map((id) => html.indexOf(`id="${id}"`)).filter((i) => i > 0)
      expect(order.length).toBeGreaterThanOrEqual(4)
      expect([...order].sort((a, b) => a - b)).toEqual(order)
      expect(html).toContain('href="#errata"')
      expect(html).not.toMatch(/available now|right away|disponible|tout de suite|freelance|Creative Developer|CV_NGUYEN|\bCV\b/i)
    })

    test('has no axe violations', async ({ page }) => {
      await page.goto(path)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
    })
  })
}

test('the relief starts, or steps aside, without logging errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  // 'ready' once the canvas has drawn the name, 'off' where WebGL2 is missing.
  await expect(page.locator('.hero')).toHaveAttribute('data-relief', /^(ready|off)$/, { timeout: 15_000 })
  expect(errors).toEqual([])
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the name and the role are visible', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Nguyễn\s+Minh/)
    await expect(page.getByText('Web & 3D Engineer · Hanoi')).toBeVisible()
    await expect(page.getByText('I build web and 3D products, and help teams deliver them.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Nguyễn Minh, home' })).toHaveAttribute('href', '/')
  })
})

test.describe('smooth scroll', () => {
  test('starts after load, at the first interaction at the latest', async ({ page }) => {
    await page.goto('/')
    await page.mouse.wheel(0, 200)
    await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  })

  test.describe('under reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })

    test('stays native', async ({ page }) => {
      await page.goto('/')
      await page.mouse.wheel(0, 200)
      await page.waitForLoadState('load')
      await page.waitForTimeout(500)
      await expect(page.locator('html')).not.toHaveClass(/\blenis\b/)
    })
  })
})

test('the tools are not indexed', async ({ request }) => {
  for (const path of ['/styleguide']) {
    const html = await (await request.get(path)).text()
    expect(html, path).toMatch(/<meta name="robots" content="noindex, nofollow"/)
  }
})
