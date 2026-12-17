import { expect, test, type Page } from '@playwright/test'

// The hero of slice S2: the relief on the site's one canvas (lib/stage), its
// fallbacks, and what the home tells crawlers and social networks.

/** Waits for the relief to start or step aside, and says which. */
async function relief(page: Page) {
  const hero = page.locator('.hero')
  await expect(hero).toHaveAttribute('data-relief', /^(ready|off)$/, { timeout: 15_000 })
  return hero.getAttribute('data-relief')
}

test.describe('with WebGL', () => {
  // CI runners draw on the CPU: the relief rightly steps aside there (D-035).
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    test.skip((await relief(page)) === 'off', 'this machine draws without a GPU')
  })

  test('draws on one canvas, under the page and hidden from assistive tech', async ({ page }) => {
    await expect(page.locator('canvas')).toHaveCount(1)
    await expect(page.locator('body > .stage[aria-hidden="true"] > canvas')).toHaveCount(1)
    await expect(page.locator('.hero canvas')).toHaveCount(0)
  })

  test('keeps the same canvas when the language changes', async ({ page }) => {
    await page.locator('.stage canvas').evaluate((c) => ((c as HTMLCanvasElement & { kept?: boolean }).kept = true))
    await page.getByRole('link', { name: 'FR (Français)' }).click()
    await expect(page).toHaveURL(/\/fr$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    expect(await relief(page)).toBe('ready')
    await expect(page.locator('canvas')).toHaveCount(1)
    expect(await page.locator('.stage canvas').evaluate((c) => (c as HTMLCanvasElement & { kept?: boolean }).kept)).toBe(true)
  })

  test('presses the plate while Space is held', async ({ page }) => {
    const hero = page.locator('.hero')
    await page.getByRole('button', { name: 'Hold Space to press the plate' }).focus()
    await page.keyboard.down('Space')
    await expect(hero).toHaveAttribute('data-pressing', '')
    await page.keyboard.up('Space')
    await expect(hero).not.toHaveAttribute('data-pressing')
  })
})

test('on the low tier, the name is pressed in by CSS and no canvas is made', async ({ page }) => {
  await page.goto('/?tier=low')
  expect(await relief(page)).toBe('off')
  await expect(page.locator('.hero')).toHaveAttribute('data-stamp', 'down')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.hero-name')).not.toHaveCSS('text-shadow', 'none')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the name is pressed in by CSS', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.hero-name')).not.toHaveCSS('text-shadow', 'none')
  })
})

for (const { path, lang, url } of [
  { path: '/', lang: 'en', url: 'https://nguyen-minh.dev' },
  { path: '/fr', lang: 'fr', url: 'https://nguyen-minh.dev/fr' },
]) {
  test(`the ${lang} home has its social card and its JSON-LD`, async ({ request }) => {
    const html = await (await request.get(path)).text()
    const image = `https://nguyen-minh.dev/og/home-${lang}.jpg`
    expect(html).toContain(`<meta property="og:image" content="${image}"/>`)
    expect(html).toContain('<meta property="og:image:width" content="1200"/>')
    expect(html).toContain(`<meta property="og:url" content="${url}"/>`)
    expect(html).toContain(`<meta name="twitter:image" content="${image}"/>`)
    const card = await request.get(`/og/home-${lang}.jpg`)
    expect(card.status()).toBe(200)
    expect(card.headers()['content-type']).toBe('image/jpeg')

    const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)
    expect(ld).not.toBeNull()
    expect(JSON.parse(ld![1])).toMatchObject({ '@context': 'https://schema.org', '@type': 'Person', name: 'Nguyễn Minh', url })
  })
}
