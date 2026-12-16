// Reads a Chrome trace and explains where the renderer main thread spent its time.
// Usage: node analyze-trace.mjs <trace.json> [outSummary.json]
import fs from 'node:fs'

const [file, out] = process.argv.slice(2)
const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
const events = Array.isArray(raw) ? raw : raw.traceEvents

// Pick the renderer main thread that did the most work.
const threadNames = new Map()
for (const e of events) if (e.ph === 'M' && e.name === 'thread_name') threadNames.set(`${e.pid}:${e.tid}`, e.args.name)
const busy = new Map()
for (const e of events) {
  if (e.ph !== 'X' || !e.dur) continue
  const k = `${e.pid}:${e.tid}`
  if (threadNames.get(k) !== 'CrRendererMain') continue
  if (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask') busy.set(k, (busy.get(k) || 0) + e.dur)
}
const mainKey = [...busy.entries()].sort((a, b) => b[1] - a[1])[0][0]
const main = events.filter((e) => `${e.pid}:${e.tid}` === mainKey && e.ph === 'X' && e.dur > 0)
main.sort((a, b) => a.ts - b.ts || b.dur - a.dur)

// Time origin: navigationStart of the main frame, else first event.
const nav = events.find((e) => e.name === 'navigationStart' && e.args?.data?.isLoadingMainFrame && e.args?.data?.documentLoaderURL?.startsWith('http'))
const t0 = nav ? nav.ts : main[0].ts
const ms = (us) => +(us / 1000).toFixed(1)
const marks = {}
for (const e of events) {
  if (e.name === 'firstContentfulPaint') marks.FCP ??= ms(e.ts - t0)
  if (e.name === 'largestContentfulPaint::Candidate') marks.LCP_lastCandidate = ms(e.ts - t0)
  if (e.name === 'domContentLoadedEventEnd') marks.DCL ??= ms(e.ts - t0)
  if (e.name === 'loadEventEnd' && e.ts > t0) marks.load ??= ms(e.ts - t0)
}

const GROUP = (name) => {
  if (/^(EvaluateScript|v8\.run|V8\.Execute|FunctionCall|TimerFire|FireAnimationFrame|FireIdleCallback|RunMicrotasks|v8\.evaluateModule|EventDispatch|XHRReadyStateChange|v8\.callFunction|RunTask)$/.test(name)) return 'Script evaluation'
  if (/compile|Compile|parseOnBackground|v8\.parse|CompileScript|CacheScript/.test(name)) return 'Script parse & compile'
  if (/^(UpdateLayoutTree|RecalculateStyles|ParseAuthorStyleSheet|ScheduleStyleRecalculation)$/.test(name)) return 'Style'
  if (/^(Layout|UpdateLayer|LayoutShift|InvalidateLayout)$/.test(name)) return 'Layout'
  if (/^(Paint|PrePaint|Layerize|UpdateLayerTree|CompositeLayers|Commit|PaintImage|Decode Image|ImageDecodeTask|Rasterize|ScrollLayer)$/.test(name)) return 'Paint & composite'
  if (/^ParseHTML$/.test(name)) return 'HTML parse'
  if (/GC|Gc|BlinkGC|ThreadState::|Sweep|Scavenge|Mark/.test(name)) return 'Garbage collection'
  return 'Other'
}

// Build nesting with a stack to get self time, and attribute to the nearest script URL.
const groups = {}
const byUrl = {}
const nameSelf = {}
const tasks = []
const stack = []
for (const e of main) {
  while (stack.length && stack[stack.length - 1].end <= e.ts) stack.pop()
  const parent = stack[stack.length - 1]
  const url = e.args?.data?.url || e.args?.data?.stackTrace?.[0]?.url || parent?.url || ''
  const node = { e, end: e.ts + e.dur, self: e.dur, url, task: parent ? parent.task : null }
  if (parent) parent.self -= e.dur
  if (!parent && (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask')) {
    node.task = { start: e.ts, dur: e.dur, groups: {}, urls: {}, names: {}, counts: {} }
    tasks.push(node.task)
  }
  stack.push(node)
  node.finalize = () => {}
  e.__node = node
}
for (const e of main) {
  const n = e.__node
  const self = Math.max(0, n.self)
  const g = GROUP(e.name)
  groups[g] = (groups[g] || 0) + self
  nameSelf[e.name] = (nameSelf[e.name] || 0) + self
  if (g.startsWith('Script') && n.url) byUrl[n.url] = (byUrl[n.url] || 0) + self
  if (n.task) {
    n.task.groups[g] = (n.task.groups[g] || 0) + self
    n.task.names[e.name] = (n.task.names[e.name] || 0) + self
    n.task.counts[e.name] = (n.task.counts[e.name] || 0) + 1
    if (g.startsWith('Script') && n.url) n.task.urls[n.url] = (n.task.urls[n.url] || 0) + self
    if (e.name === 'FunctionCall' && e.args?.data?.functionName) {
      const fn = `${e.args.data.functionName}@${(e.args.data.url || '').split('/').pop()}:${e.args.data.lineNumber}`
      n.task.fns ||= {}
      n.task.fns[fn] = (n.task.fns[fn] || 0) + e.dur
    }
  }
}

const top = (obj, n = 5) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k.replace(/^https?:\/\/[^/]+/, ''), ms(v)])
const total = Object.values(groups).reduce((a, b) => a + b, 0)
const long = tasks.filter((t) => t.dur > 50000).sort((a, b) => b.dur - a.dur)
const tbtAfterFcp = tasks.filter((t) => marks.FCP !== undefined && (t.start - t0) / 1000 >= marks.FCP).reduce((s, t) => s + Math.max(0, t.dur - 50000), 0)

const summary = {
  thread: mainKey, marks,
  mainThreadTotalMs: ms(total),
  byGroupMs: Object.fromEntries(top(groups, 20)),
  byScriptUrlMs: top(byUrl, 10),
  topEventNamesSelfMs: top(nameSelf, 15),
  longTasks: long.length,
  blockingTimeAfterFcpMs: ms(tbtAfterFcp),
  top10LongTasks: long.slice(0, 10).map((t) => ({
    startMs: ms(t.start - t0), durMs: ms(t.dur),
    groups: top(t.groups, 4), urls: top(t.urls, 3), names: top(t.names, 5),
    counts: Object.fromEntries(Object.entries(t.counts).filter(([k]) => /UpdateLayoutTree|Layout|FunctionCall|EvaluateScript|MinorGC|MajorGC|ParseHTML/.test(k))),
    fns: t.fns ? top(t.fns, 3) : [],
  })),
}
console.log(JSON.stringify(summary, null, 2))
if (out) fs.writeFileSync(out, JSON.stringify(summary, null, 2))
