// Baseline measurements that Lighthouse navigation mode cannot give:
//   1. JS weight per route (gzip bytes on the wire), at load and after a full scroll
//   2. Lab INP on real interactions (web-vitals attribution build)
//   3. A Performance trace of the home page under mobile throttling
// Usage: node measure.mjs <outDir> <base> <js|inp|trace>
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const CHROME =
  process.env.CHROME_PATH ||
  path.join(os.homedir(), '.cache/chrome-for-testing/chrome/mac_arm-159.0.8154.107/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
const [outDir, base, mode] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

// Lighthouse "devtools" mobile throttling values (slow 4G, 4x CPU).
const MOBILE_NET = { offline: false, latency: 562.5, downloadThroughput: (1474.56 * 1024) / 8, uploadThroughput: (675 * 1024) / 8 }
const PROFILES = {
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4, net: MOBILE_NET },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false, cpu: 1, net: null },
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true })

async function newPage(profileName) {
  const p = PROFILES[profileName]
  const ctx = await browser.newContext({
    viewport: p.viewport, deviceScaleFactor: p.deviceScaleFactor, isMobile: p.isMobile, hasTouch: p.hasTouch,
  })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  if (p.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu })
  if (p.net) await cdp.send('Network.emulateNetworkConditions', p.net)
  return { ctx, page, cdp }
}

// ─── 1. JS weight per route ─────────────────────────────────────────────────
async function jsWeights() {
  const routes = ['/', '/projects/askar', '/projects/wattwiller', '/projects/brasserie-licorne', '/projects/filedrop', '/donut', '/performancetest', '/this-page-does-not-exist']
  const rows = []
  for (const route of routes) {
    const { ctx, page, cdp } = await newPage('desktop')
    const reqs = new Map()
    cdp.on('Network.responseReceived', (e) => {
      if (e.type === 'Script') reqs.set(e.requestId, { url: e.response.url, phase: 'load', bytes: 0, headers: e.response.encodedDataLength || 0 })
    })
    let phase = 'load'
    cdp.on('Network.requestWillBeSent', (e) => { if (reqs.has(e.requestId)) reqs.get(e.requestId).phase = phase })
    cdp.on('Network.loadingFinished', (e) => {
      const r = reqs.get(e.requestId)
      if (r) r.bytes = Math.max(0, e.encodedDataLength - r.headers)
    })
    const resp = await page.goto(base + route, { waitUntil: 'load' })
    await page.waitForTimeout(4000) // idle-time dynamic imports
    const html = await resp.text()
    const atLoad = [...reqs.values()]
    const loadBytes = atLoad.reduce((s, r) => s + r.bytes, 0)
    const inHtml = atLoad.filter((r) => html.includes(new URL(r.url).pathname))
    const htmlBytes = inHtml.reduce((s, r) => s + r.bytes, 0)
    // Scroll the whole page slowly to trigger every lazy chunk.
    phase = 'scroll'
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y <= height; y += 600) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(250)
    }
    await page.waitForTimeout(3000)
    const all = [...reqs.values()]
    const allBytes = all.reduce((s, r) => s + r.bytes, 0)
    const status = resp.status()
    rows.push({
      route, status,
      htmlScripts: inHtml.length, htmlScriptKB: +(htmlBytes / 1024).toFixed(1),
      loadScripts: atLoad.length, loadKB: +(loadBytes / 1024).toFixed(1),
      afterScrollScripts: all.length, afterScrollKB: +(allBytes / 1024).toFixed(1),
      chunks: all.map((r) => ({ file: new URL(r.url).pathname.split('/').pop(), kb: +(r.bytes / 1024).toFixed(1), phase: r.phase, inHtml: html.includes(new URL(r.url).pathname) })),
    })
    console.log(route, status, `html-referenced ${inHtml.length} files ${(htmlBytes / 1024).toFixed(1)} KB | at load ${atLoad.length} files ${(loadBytes / 1024).toFixed(1)} KB | after full scroll ${all.length} files ${(allBytes / 1024).toFixed(1)} KB`)
    await ctx.close()
  }
  fs.writeFileSync(path.join(outDir, 'js-weights.json'), JSON.stringify(rows, null, 2))
}

// ─── 2. Lab INP ──────────────────────────────────────────────────────────────
async function inp() {
  const wv = fs.readFileSync(new URL('./node_modules/web-vitals/dist/web-vitals.attribution.iife.js', import.meta.url), 'utf8')
  const results = {}
  for (const prof of ['mobile', 'desktop']) {
    for (let run = 1; run <= 3; run++) {
      const { ctx, page } = await newPage(prof)
      await page.addInitScript(wv + `
        window.__inp = []; window.__events = [];
        webVitals.onINP((m) => window.__inp.push({ value: m.value, target: m.attribution.interactionTarget, type: m.attribution.interactionType, inputDelay: m.attribution.inputDelay, processing: m.attribution.processingDuration, presentation: m.attribution.presentationDelay }), { reportAllChanges: true, durationThreshold: 0 });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__events.push({ name: e.name, dur: e.duration, target: (e.target && (e.target.getAttribute('aria-label') || e.target.textContent || e.target.tagName) || '').trim().slice(0, 40) }) }).observe({ type: 'event', durationThreshold: 16, buffered: true });
      `)
      await page.goto(base + '/', { waitUntil: 'load' })
      await page.waitForTimeout(3000)
      const act = async (label, fn) => {
        try { await fn(); await page.waitForTimeout(1200) } catch (e) { console.log('  skip', label, e.message.split('\n')[0]) }
      }
      const tapOrClick = (loc) => (prof === 'mobile' ? loc.tap() : loc.click())
      await act('lang FR', () => tapOrClick(page.locator('[aria-label="Language"] button', { hasText: /^fr$/i }).first()))
      await act('lang EN', () => tapOrClick(page.locator('[aria-label="Language"] button', { hasText: /^en$/i }).first()))
      await act('theme', () => tapOrClick(page.locator('button[aria-label*="mode"]').first()))
      await act('theme back', () => tapOrClick(page.locator('button[aria-label*="mode"]').first()))
      await act('hero CTA', () => tapOrClick(page.locator('#hero button').first()))
      await act('scroll to lab', () => page.locator('#lab').scrollIntoViewIfNeeded())
      await page.waitForTimeout(2500)
      await act('lab tab physics', () => tapOrClick(page.locator('#lab button', { hasText: 'PHYSICS' }).first()))
      await page.waitForTimeout(1500)
      await act('lab tab flowfield', () => tapOrClick(page.locator('#lab button', { hasText: 'FLOW FIELD' }).first()))
      await act('keyboard Tab x3', async () => { for (let i = 0; i < 3; i++) await page.keyboard.press('Tab') })
      // Hidden page triggers the final INP report.
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) })
      await page.waitForTimeout(500)
      const data = await page.evaluate(() => ({ inp: window.__inp, events: window.__events }))
      const last = data.inp[data.inp.length - 1]
      const worst = [...data.events].sort((a, b) => b.dur - a.dur).slice(0, 5)
      ;(results[prof] ||= []).push({ run, inp: last, worstEvents: worst })
      console.log(prof, run, 'INP', last ? `${Math.round(last.value)} ms on ${last.type} ${last.target} (delay ${Math.round(last.inputDelay)} / processing ${Math.round(last.processing)} / presentation ${Math.round(last.presentation)})` : 'n/a', '| worst:', worst.map((w) => `${w.name}:${Math.round(w.dur)}ms[${w.target}]`).join(', '))
      await ctx.close()
    }
  }
  fs.writeFileSync(path.join(outDir, 'inp.json'), JSON.stringify(results, null, 2))
}

// ─── 3. Performance trace (home, mobile throttling) ─────────────────────────
async function trace() {
  const { ctx, page } = await newPage('mobile')
  const file = path.join(outDir, 'home-mobile-trace.json')
  await browser.startTracing(page, {
    path: file,
    screenshots: true,
    categories: ['-*', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'disabled-by-default-devtools.timeline.stack', 'v8.execute', 'disabled-by-default-v8.cpu_profiler', 'blink.user_timing', 'loading', 'latencyInfo', 'disabled-by-default-devtools.screenshot', 'v8', 'blink', 'cc', 'gpu'],
  })
  await page.goto(base + '/', { waitUntil: 'load' })
  await page.waitForTimeout(6000)
  await browser.stopTracing()
  console.log('trace written', file, (fs.statSync(file).size / 1e6).toFixed(1), 'MB')
  await ctx.close()
}

if (mode === 'js') await jsWeights()
if (mode === 'inp') await inp()
if (mode === 'trace') await trace()
await browser.close()
