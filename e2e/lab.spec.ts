import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Slice S6a: the Press Room. Its pages are in the server HTML, an experiment
// loads only when started, one runs at a time, and the home carries none of
// their code.

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const SLUGS = ['ascii-fluid', 'physics-particles', 'flow-field', 'donut', 'flow-globe', 'piano', 'ink-diffusion', 'typeset']

test('the server HTML of /lab lists every experiment with its still', async ({ request }) => {
  const html = await (await request.get('/lab')).text()
  for (const slug of SLUGS) expect(html).toContain(`href="/lab/${slug}"`)
  expect(html).toContain('Crystal Morphing')
  expect(html).toContain('<link rel="alternate" hrefLang="fr" href="https://nguyen-minh.dev/fr/lab"')
})

test('an experiment page is in the server HTML, in English and in French', async ({ request }) => {
  const en = await (await request.get('/lab/piano')).text()
  expect(en).toContain('<h1')
  expect(en).toContain('Run the experiment')
  expect(en).toContain('This one makes sound.')
  const fr = await (await request.get('/fr/lab/piano')).text()
  expect(fr).toContain('Lancer l’expérience')
})

test('the old experiment routes move to the Press Room', async ({ request }) => {
  for (const [from, to] of [['/donut', '/lab/donut'], ['/performancetest', '/lab/flow-globe']]) {
    const res = await request.get(from, { maxRedirects: 0 })
    expect(res.status()).toBe(308)
    expect(res.headers().location).toBe(to)
    expect((await request.get(to)).status()).toBe(200)
  }
})

test('the reliefs have their page, the name pressed under their title', async ({ page }) => {
  await page.goto('/lab/ink-diffusion')
  await expect(page.locator('h1')).toHaveText('Ink Diffusion')
  await expect(page.locator('.lab-relief p.hero-name')).toContainText('Nguyễn')
  await expect(page.locator('.lab-relief .hero')).toHaveAttribute('data-relief', /ready|off/, { timeout: 15_000 })
})

test('the Lab note tells the LazyMotion revert with its numbers', async ({ request }) => {
  const html = await (await request.get('/lab')).text()
  expect(html).toContain('id="lazymotion"')
  expect(html).toContain('First-load JS went from 328 KB to 336 KB gzip')
})

test('an unknown experiment is a 404', async ({ request }) => {
  expect((await request.get('/lab/nothing-here')).status()).toBe(404)
})

test('starting an experiment runs it, and stopping gives the still back', async ({ page }) => {
  await page.goto('/lab/ascii-fluid')
  const stage = page.locator('.lab-stage')
  await expect(stage).toHaveAttribute('data-state', 'idle')
  await expect(stage.locator('canvas')).toHaveCount(0)
  await page.getByRole('button', { name: 'Run the experiment' }).click()
  await expect(stage).toHaveAttribute('data-state', 'running')
  await expect(stage.locator('canvas')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Stop' })).toBeFocused()
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(stage).toHaveAttribute('data-state', 'idle')
  await expect(stage.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Run the experiment' })).toBeFocused()
})

test('the Press Room runs the physics on its own, without taking the focus', async ({ page }) => {
  await page.goto('/lab')
  await page.waitForLoadState('load')
  const stage = page.locator('#lab-live').locator('xpath=ancestor::section').locator('.lab-stage')
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute('data-state', 'running', { timeout: 10_000 })
  await expect(stage.locator('canvas')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Stop' })).not.toBeFocused()
})

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the Press Room keeps the physics as a still until Run', async ({ page }) => {
    await page.goto('/lab')
    await page.waitForLoadState('load')
    const stage = page.locator('#lab-live').locator('xpath=ancestor::section').locator('.lab-stage')
    await stage.scrollIntoViewIfNeeded()
    await page.waitForTimeout(2500)
    await expect(stage).toHaveAttribute('data-state', 'idle')
  })
})

// D-057: the old /performancetest globe, back. It starts by itself on its
// page; WebGPURenderer draws it with WebGPU, or WebGL2 where there is none
// (the CI's Chrome has no GPU). If it cannot start, the still stays.
test('Flow Globe has its page in the server HTML', async ({ request }) => {
  const html = await (await request.get('/lab/flow-globe')).text()
  expect(html).toContain('Flow Globe')
  expect(html).toContain('3,072 trails of 80 points')
  expect(html).toContain('src="/_next/image?url=%2Flab%2Fflow-globe.jpg')
  const fr = await (await request.get('/fr/lab/flow-globe')).text()
  expect(fr).toContain('3 072 traînées de 80 points')
})

test('Flow Globe starts by itself, without taking the focus, and stops', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/lab/flow-globe')
  await page.waitForLoadState('load')
  const stage = page.locator('.lab-stage')
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute('data-state', /running|failed/, { timeout: 60_000 })
  if ((await stage.getAttribute('data-state')) === 'failed') {
    await expect(stage.locator('img')).toBeVisible()
    return
  }
  await expect(stage.locator('canvas')).toHaveCount(1)
  await expect(stage.locator('[data-backend]')).toHaveAttribute('data-backend', /^(webgpu|webgl2)$/)
  await expect(page.getByRole('button', { name: 'Stop' })).not.toBeFocused()
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(stage).toHaveAttribute('data-state', 'idle')
  await expect(stage.locator('canvas')).toHaveCount(0)
  await expect(stage.locator('[data-backend]')).toHaveCount(0)
})

test.describe('Flow Globe under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('waits for Run', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/lab/flow-globe')
    await page.waitForLoadState('load')
    const stage = page.locator('.lab-stage')
    await stage.scrollIntoViewIfNeeded()
    await page.waitForTimeout(2500)
    await expect(stage).toHaveAttribute('data-state', 'idle')
    await page.getByRole('button', { name: 'Run the experiment' }).click()
    await expect(stage).toHaveAttribute('data-state', /running|failed/, { timeout: 60_000 })
  })
})

test('the home shows three stills and loads no experiment code', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (r) => {
    if (r.resourceType() === 'script' && r.url().startsWith('http')) scripts.push(r.url())
  })
  await page.goto('/')
  const section = page.locator('#lab')
  await expect(section.locator('h2')).toHaveText('Experiments, with their bill')
  await expect(section.locator('li')).toHaveCount(3)
  await expect(section.locator('h3')).toHaveText(['Crystal Morphing', 'Flow Globe', 'Flow Field'])
  await section.scrollIntoViewIfNeeded()
  await expect(section.locator('img').first()).toBeVisible()
  await page.waitForLoadState('networkidle')
  // Nothing from matter-js or three's renderers (both strings are in their
  // chunks of the build).
  const bodies = await Promise.all(scripts.map(async (u) => (await page.request.get(u)).text()))
  for (const body of bodies) {
    expect(body).not.toContain('Matter.Engine')
    expect(body).not.toContain('WebGPURenderer')
  }
})

test('the Press Room has a way back to its section of the home', async ({ page }) => {
  await page.goto('/lab')
  await page.getByRole('link', { name: 'Back to the home page' }).click()
  await expect(page).toHaveURL(/\/#lab$/)
  await expect(page.locator('#lab-title')).toBeInViewport()
  await page.goto('/fr/lab')
  await expect(page.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/fr#lab')
})

test('/lab and an experiment page pass axe', async ({ page }) => {
  for (const path of ['/lab', '/lab/donut', '/lab/flow-globe', '/lab/typeset']) {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
    expect(violations, `${path}: ${violations.map((v) => v.id).join(', ')}`).toEqual([])
  }
})

test('an unknown address gets the plain 404 page', async ({ request }) => {
  const res = await request.get('/this/was/never/printed')
  expect(res.status()).toBe(404)
  expect(await res.text()).toContain('This page was never printed.')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('an experiment page shows its still and its budget', async ({ page }) => {
    await page.goto('/lab/flow-field')
    await expect(page.locator('.lab-stage img')).toBeVisible()
    await expect(page.locator('h1')).toHaveText('Flow Field')
  })
})
