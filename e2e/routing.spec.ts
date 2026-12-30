import { expect, test } from '@playwright/test'

// URLs and what the server answers, without a browser page (D-016, D-017).
// The answers do not depend on the viewport: playwright.config runs this file
// in the desktop project only.

const noFollow = { maxRedirects: 0 }

test('English is served at the bare URL, French under /fr', async ({ request }) => {
  for (const [path, lang] of [
    ['/', 'en'],
    ['/fr', 'fr'],
  ] as const) {
    const res = await request.get(path, noFollow)
    expect(res.status(), path).toBe(200)
    expect(await res.text(), path).toContain(`<html lang="${lang}"`)
  }
})

test('/en redirects permanently to the bare URL', async ({ request }) => {
  for (const [from, to] of [
    ['/en', '/'],
    ['/en/styleguide', '/styleguide'],
  ]) {
    const res = await request.get(from, noFollow)
    expect(res.status(), from).toBe(308)
    expect(new URL(res.headers().location, 'http://x').pathname, from).toBe(to)
  }
})

test('files and unknown URLs are left alone', async ({ request }) => {
  const expectations: [string, number][] = [
    ['/og/home-en.jpg', 200],
    ['/nope', 404],
    ['/fr/nope', 404],
    ['/fr/styleguide', 404],
  ]
  for (const [path, status] of expectations) expect((await request.get(path, noFollow)).status(), path).toBe(status)
})

test('the old CV addresses lead to the About section', async ({ request }) => {
  for (const [from, to] of [
    ['/CV_NGUYEN_EN.pdf', '/#about'],
    ['/CV_NGUYEN.pdf', '/fr#about'],
  ]) {
    const res = await request.get(from, noFollow)
    expect(res.status(), from).toBe(308)
    expect(res.headers().location, from).toBe(to)
  }
})

test('robots.txt keeps the tools out and points to the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /styleguide')
  expect(robots).not.toContain('Disallow: /lab')
  expect(robots).toContain('Sitemap: https://nguyen-minh.dev/sitemap.xml')
})

test('the sitemap has real URLs with hreflang alternates', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain('<loc>https://nguyen-minh.dev</loc>')
  expect(xml).toContain('<loc>https://nguyen-minh.dev/fr</loc>')
  expect(xml).toContain('hreflang="x-default"')
  expect(xml).not.toContain('#')
})
