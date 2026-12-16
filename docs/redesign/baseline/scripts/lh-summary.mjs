// Summarise Lighthouse JSON reports: medians per route/form factor + diagnostics.
import fs from 'node:fs'
import path from 'node:path'

const dir = process.argv[2]
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
const groups = {}
for (const f of files) {
  const [slug, ff, run] = f.replace('.json', '').split('.')
  const lhr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  ;(groups[`${slug}|${ff}`] ||= []).push({ run: +run, lhr })
}
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] }
const out = {}
for (const [key, runs] of Object.entries(groups).sort()) {
  runs.sort((a, b) => a.run - b.run)
  const m = (fn) => runs.map((r) => fn(r.lhr))
  const A = (l, id) => l.audits[id]
  const stat = (fn) => { const v = m(fn); return { min: Math.min(...v), med: median(v), max: Math.max(...v) } }
  const pick = runs[runs.length - 1].lhr // last (warm server) run for diagnostics
  const net = A(pick, 'network-requests').details.items
  const js = net.filter((r) => r.resourceType === 'Script')
  const fonts = net.filter((r) => r.resourceType === 'Font')
  const imgs = net.filter((r) => r.resourceType === 'Image')
  const failing = (cat) => pick.categories[cat].auditRefs
    .map((ref) => pick.audits[ref.id])
    .filter((a) => a && a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual')
    .map((a) => `${a.id}: ${a.title}${a.displayValue ? ' (' + a.displayValue + ')' : ''}`)
  const lcpEl = A(pick, 'largest-contentful-paint-element')
  const lcpItems = lcpEl?.details?.items || []
  const lcpNode = lcpItems.find((i) => i.items)?.items?.[0]?.node || lcpItems[0]?.node
  const lcpPhases = lcpItems.find((i) => i.headings?.some((h) => h.key === 'phase'))?.items
  const breakdown = A(pick, 'lcp-breakdown-insight')?.details?.items?.find((i) => i.type === 'table' || i.items)?.items
  out[key] = {
    runs: runs.length,
    perf: stat((l) => Math.round(l.categories.performance.score * 100)),
    a11y: stat((l) => Math.round(l.categories.accessibility.score * 100)),
    bp: stat((l) => Math.round(l.categories['best-practices'].score * 100)),
    seo: stat((l) => Math.round(l.categories.seo.score * 100)),
    FCP: stat((l) => Math.round(A(l, 'first-contentful-paint').numericValue)),
    LCP: stat((l) => Math.round(A(l, 'largest-contentful-paint').numericValue)),
    TBT: stat((l) => Math.round(A(l, 'total-blocking-time').numericValue)),
    CLS: stat((l) => +A(l, 'cumulative-layout-shift').numericValue.toFixed(3)),
    SI: stat((l) => Math.round(A(l, 'speed-index').numericValue)),
    lcpElement: lcpNode ? `${lcpNode.nodeLabel} — ${lcpNode.selector}`.slice(0, 160) : null,
    lcpPhases: (lcpPhases || breakdown || []).map((p) => `${p.phase || p.subpart || p.label}: ${Math.round(p.timing ?? p.duration ?? 0)}ms`),
    totalKB: Math.round(A(pick, 'total-byte-weight').numericValue / 1024),
    jsFiles: js.length,
    jsKB: +(js.reduce((s, r) => s + r.transferSize, 0) / 1024).toFixed(1),
    fontKB: +(fonts.reduce((s, r) => s + r.transferSize, 0) / 1024).toFixed(1),
    fonts: fonts.map((r) => `${r.url.split('/').pop()} ${(r.transferSize / 1024).toFixed(1)}KB`),
    imgKB: +(imgs.reduce((s, r) => s + r.transferSize, 0) / 1024).toFixed(1),
    thirdParty: [...new Set(net.map((r) => new URL(r.url).host))].filter((h) => !h.startsWith('localhost')),
    mainThread: (A(pick, 'mainthread-work-breakdown')?.details?.items || []).map((i) => `${i.groupLabel || i.group}: ${Math.round(i.duration)}ms`),
    bootup: (A(pick, 'bootup-time')?.details?.items || []).slice(0, 5).map((i) => `${i.url.replace(/^https?:\/\/[^/]+/, '')}: total ${Math.round(i.total)} / script ${Math.round(i.scripting)} / parse ${Math.round(i.scriptParseCompile)}ms`),
    longTasks: (A(pick, 'long-tasks')?.details?.items || []).slice(0, 5).map((i) => `${i.url.replace(/^https?:\/\/[^/]+/, '')} start ${Math.round(i.startTime)} dur ${Math.round(i.duration)}ms`),
    unusedJsKB: Math.round((A(pick, 'unused-javascript')?.details?.overallSavingsBytes || 0) / 1024),
    failingA11y: failing('accessibility'),
    failingBP: failing('best-practices'),
    failingSEO: failing('seo'),
    perfOpportunities: pick.categories.performance.auditRefs.map((r) => pick.audits[r.id])
      .filter((a) => a && a.score !== null && a.score < 0.9 && !['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index'].includes(a.id))
      .map((a) => `${a.id}${a.displayValue ? ' (' + a.displayValue + ')' : ''}`),
  }
}
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2))
for (const [k, v] of Object.entries(out)) {
  console.log(`\n### ${k} (${v.runs} runs)`)
  console.log(`P ${v.perf.min}/${v.perf.med}/${v.perf.max} A11y ${v.a11y.med} BP ${v.bp.med} SEO ${v.seo.med} | FCP ${v.FCP.med} LCP ${v.LCP.min}/${v.LCP.med}/${v.LCP.max} TBT ${v.TBT.min}/${v.TBT.med}/${v.TBT.max} CLS ${v.CLS.med} SI ${v.SI.med}`)
  console.log(`LCP el: ${v.lcpElement}`)
  console.log(`LCP phases: ${v.lcpPhases.join(' | ')}`)
  console.log(`total ${v.totalKB}KB | JS ${v.jsFiles} files ${v.jsKB}KB (unused ~${v.unusedJsKB}KB) | fonts ${v.fontKB}KB | img ${v.imgKB}KB | 3p: ${v.thirdParty.join(',') || 'none'}`)
  console.log(`main thread: ${v.mainThread.join(' | ')}`)
  console.log(`bootup: ${v.bootup.join(' || ')}`)
  console.log(`long tasks: ${v.longTasks.join(' || ')}`)
  console.log(`fail a11y: ${v.failingA11y.join(' ; ') || '-'} | fail BP: ${v.failingBP.join(' ; ') || '-'} | fail SEO: ${v.failingSEO.join(' ; ') || '-'}`)
  console.log(`perf opps: ${v.perfOpportunities.join(' ; ') || '-'}`)
}
