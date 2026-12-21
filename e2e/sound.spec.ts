import { expect, test, type Page } from '@playwright/test'

// Sound (slice S13): off by default, nothing sound-related loads before the
// visitor turns it on, the choice is remembered, and it goes quiet when the
// tab is hidden.

/** Counts audio contexts and the sources the synth starts. */
async function spyOnAudio(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __audio: { contexts: number; sources: number; state: string } }
    w.__audio = { contexts: 0, sources: 0, state: '' }
    const Native = window.AudioContext
    if (!Native) return
    class Spy extends Native {
      constructor(o?: AudioContextOptions) {
        super(o)
        w.__audio.contexts++
        this.addEventListener('statechange', () => (w.__audio.state = this.state))
      }
    }
    window.AudioContext = Spy
    for (const m of ['createOscillator', 'createBufferSource'] as const) {
      const original = BaseAudioContext.prototype[m] as (...a: unknown[]) => AudioNode
      ;(BaseAudioContext.prototype as unknown as Record<string, unknown>)[m] = function (this: BaseAudioContext, ...a: unknown[]) {
        w.__audio.sources++
        return original.apply(this, a)
      }
    }
  })
}

const audio = (page: Page) => page.evaluate(() => (window as unknown as { __audio: { contexts: number; sources: number; state: string } }).__audio)

/** Every script the page fetches, with whether it is the synth. */
function watchScripts(page: Page) {
  const scripts: { url: string; synth: boolean }[] = []
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'script') return
    const body = await r.text().catch(() => '')
    scripts.push({ url: r.url(), synth: body.includes('createBiquadFilter') })
  })
  return scripts
}

test('is off by default and loads nothing until it is turned on', async ({ page, isMobile }) => {
  await spyOnAudio(page)
  const scripts = watchScripts(page)
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Sound', exact: true })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  // Use the page a little: hover links, open and close the menu.
  if (!isMobile) await page.getByRole('link', { name: /See all work/ }).hover()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Close' }).click()
  await page.waitForLoadState('networkidle')
  expect(await audio(page)).toMatchObject({ contexts: 0, sources: 0 })
  expect(scripts.filter((s) => s.synth)).toEqual([])
  const before = scripts.length

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => scripts.slice(before).filter((s) => s.synth).length).toBe(1)
  await expect.poll(async () => (await audio(page)).contexts).toBe(1)
  // The synth plays: the menu rustles.
  const sources = (await audio(page)).sources
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect.poll(async () => (await audio(page)).sources).toBeGreaterThan(sources)
})

test('remembers the choice, and waits for a gesture to start the audio', async ({ page }) => {
  await spyOnAudio(page)
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Sound', exact: true })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => localStorage.getItem('sound'))).toBe('on')

  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await page.waitForLoadState('networkidle')
  expect((await audio(page)).contexts).toBe(0)
  await page.locator('main').click({ position: { x: 5, y: 5 } })
  await expect.poll(async () => (await audio(page)).contexts).toBe(1)

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('sound'))).toBeNull()
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
})

test('works from the keyboard, in both languages', async ({ page }) => {
  await page.goto('/fr')
  const toggle = page.getByRole('button', { name: 'Son', exact: true })
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
})

test('goes quiet while the tab is hidden', async ({ page }) => {
  await spyOnAudio(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Sound', exact: true }).click()
  // The synth is in once the toggle's own click has played.
  await expect.poll(async () => (await audio(page)).sources).toBeGreaterThan(0)
  await expect.poll(async () => (await audio(page)).state).toBe('running')
  const hide = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await hide(true)
  await expect.poll(async () => (await audio(page)).state).toBe('suspended')
  const sources = (await audio(page)).sources
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.waitForTimeout(300)
  expect((await audio(page)).sources).toBe(sources)
})

test('is hidden without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toBeHidden()
  await context.close()
})

test('the styleguide auditions every sound', async ({ page }) => {
  await spyOnAudio(page)
  await page.goto('/styleguide#sound')
  for (const name of ['paper', 'brush', 'press', 'release', 'seal', 'type']) {
    const sources = (await audio(page)).sources
    await page.getByRole('button', { name, exact: true }).click()
    await expect.poll(async () => (await audio(page)).sources, name).toBeGreaterThan(sources)
  }
})
