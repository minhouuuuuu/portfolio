// Lighthouse baseline runner. One fresh Chrome per run (cold cache).
// Usage: node lh-run.mjs <outDir> <base> <runsSpec...>
//   runsSpec = "<path>:<mobileRuns>:<desktopRuns>"
import lighthouse from 'lighthouse'
import desktopConfig from 'lighthouse/core/config/desktop-config.js'
import * as chromeLauncher from 'chrome-launcher'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const CHROME =
  process.env.CHROME_PATH ||
  path.join(os.homedir(), '.cache/chrome-for-testing/chrome/mac_arm-159.0.8154.107/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')

const [outDir, base, ...specs] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const jobs = []
for (const spec of specs) {
  const [p, m, d] = spec.split(':')
  for (let i = 1; i <= Number(m); i++) jobs.push({ p, ff: 'mobile', i })
  for (let i = 1; i <= Number(d); i++) jobs.push({ p, ff: 'desktop', i })
}
// Interleave form factors / routes so slow machine drift is spread across them.
jobs.sort((a, b) => a.i - b.i)

for (const job of jobs) {
  const url = base + job.p
  const chrome = await chromeLauncher.launch({
    chromePath: CHROME,
    chromeFlags: ['--headless=new', '--no-first-run', '--no-default-browser-check'],
  })
  try {
    const res = await lighthouse(
      url,
      {
        port: chrome.port, output: 'json', logLevel: 'error',
        // e.g. BLOCK='*/_vercel/insights/*' so prod runs do not count as real visits
        ...(process.env.BLOCK ? { blockedUrlPatterns: process.env.BLOCK.split(',') } : {}),
      },
      job.ff === 'desktop' ? desktopConfig : undefined,
    )
    const slug = (job.p === '/' ? 'home' : job.p.replace(/^\//, '').replace(/\//g, '_')) || 'home'
    const file = path.join(outDir, `${slug}.${job.ff}.${job.i}.json`)
    fs.writeFileSync(file, res.report)
    const c = res.lhr.categories
    const a = res.lhr.audits
    console.log(
      [slug, job.ff, job.i,
        'P', Math.round(c.performance.score * 100),
        'A11y', Math.round(c.accessibility.score * 100),
        'BP', Math.round(c['best-practices'].score * 100),
        'SEO', Math.round(c.seo.score * 100),
        'LCP', Math.round(a['largest-contentful-paint'].numericValue),
        'TBT', Math.round(a['total-blocking-time'].numericValue),
        'CLS', a['cumulative-layout-shift'].numericValue.toFixed(3),
        res.lhr.runtimeError ? 'ERR ' + res.lhr.runtimeError.code : '',
      ].join(' '),
    )
  } catch (e) {
    console.log('FAILED', job, e.message)
  } finally {
    await chrome.kill()
  }
}
console.log('DONE')
