import { chromium } from 'playwright-core'
import os from 'node:os'
import path from 'node:path'
const CHROME = process.env.CHROME_PATH || path.join(os.homedir(), '.cache/chrome-for-testing/chrome/mac_arm-159.0.8154.107/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
const out = process.argv[2], base = process.argv[3]
const b = await chromium.launch({ executablePath: CHROME, headless: true })
for (const [name, vp, js, full] of [
  ['old-home-1440', { width: 1440, height: 900 }, true, false],
  ['old-home-390', { width: 390, height: 844 }, true, false],
  ['old-home-1440-nojs', { width: 1440, height: 900 }, false, false],
  ['old-home-390-nojs', { width: 390, height: 844 }, false, false],
  ['old-home-1440-full', { width: 1440, height: 900 }, true, true],
]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, javaScriptEnabled: js, reducedMotion: 'no-preference' })
  const p = await ctx.newPage()
  await p.goto(base + '/', { waitUntil: 'load' })
  await p.waitForTimeout(js ? 4500 : 800)
  if (full) {
    const h = await p.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < h; y += 700) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(200) }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1500)
  }
  await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 72, fullPage: full })
  if (!js) {
    const vis = await p.evaluate(() => [...document.querySelectorAll('#hero h1, #hero p, #hero a, #hero button')].map((el) => `${el.tagName}:${getComputedStyle(el).visibility}/${getComputedStyle(el).opacity}:${(el.textContent||'').trim().slice(0,18)}`))
    const letters = await p.evaluate(() => [...document.querySelectorAll('.hero-letter')].map((el) => getComputedStyle(el).visibility).join(','))
    console.log(name, 'hero elements:', vis.join(' | '), '\n  letters:', letters)
  }
  await ctx.close()
}
await b.close()
