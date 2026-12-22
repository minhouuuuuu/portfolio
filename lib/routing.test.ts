import { describe, expect, it } from 'vitest'
import { experiments } from '@/content/lab'
import { pages } from '@/content/projects'
import nextConfig from '@/next.config'
import { homeRewrites, redirects, rewrites } from './routing'

// A small model of how Next matches `source` patterns: named params with an
// optional (regex) group, and `:name*` for any number of segments. Enough for
// the patterns this site uses.
function compile(source: string): RegExp {
  let re = ''
  let i = 0
  while (i < source.length) {
    if (source[i] === ':') {
      const name = /^:(\w+)/.exec(source.slice(i))![1]
      i += name.length + 1
      if (source[i] === '(') {
        let depth = 0
        const start = i
        do {
          if (source[i] === '(') depth++
          if (source[i] === ')') depth--
          i++
        } while (depth > 0)
        re += `(?<${name}>${source.slice(start + 1, i - 1)})`
      } else if (source[i] === '*') {
        i++
        // `/:name*` also matches the bare prefix.
        if (re.endsWith('/')) re = re.slice(0, -1) + `(?:/(?<${name}>.*))?`
        else re += `(?<${name}>.*)`
      } else {
        re += `(?<${name}>[^/]+)`
      }
    } else {
      re += source[i].replace(/[.+?^${}()|[\]\\]/g, '\\$&')
      i++
    }
  }
  return new RegExp(`^${re}$`)
}

function apply(rules: { source: string; destination: string }[], path: string): string | null {
  for (const rule of rules) {
    const m = compile(rule.source).exec(path)
    if (m) return rule.destination.replace(/:(\w+)\*?/g, (_, name) => m.groups?.[name] ?? '').replace(/\/$/, '') || '/'
  }
  return null
}

describe('rewrites', () => {
  it('serve English pages from the bare URL', () => {
    expect(apply(homeRewrites, '/')).toBe('/en')
    expect(apply(rewrites, '/styleguide')).toBe('/en/styleguide')
    expect(apply(rewrites, '/work/askar')).toBe('/en/work/askar')
    expect(apply(rewrites, '/lab/donut')).toBe('/en/lab/donut')
  })

  // After the files, Vercel answers the home's data requests with its HTML
  // and every way back to the home reloads the page (D-063).
  it('rewrite the home before the files, and only there', async () => {
    const all = await nextConfig.rewrites!()
    if (Array.isArray(all)) throw new Error('expected the three lists')
    expect(apply(all.beforeFiles as typeof rewrites, '/')).toBe('/en')
    expect(apply(all.afterFiles as typeof rewrites, '/')).toBeNull()
  })

  it('leave language prefixes alone', () => {
    expect(apply(rewrites, '/fr')).toBeNull()
    expect(apply(rewrites, '/fr/work/askar')).toBeNull()
    expect(apply(rewrites, '/en/work')).toBeNull()
  })

  it('only reserve whole segments', () => {
    expect(apply(rewrites, '/french')).toBe('/en/french')
    expect(apply(rewrites, '/entry')).toBe('/en/entry')
    expect(apply(rewrites, '/projectsx')).toBe('/en/projectsx')
  })

  it('hand the old /projects URLs to the redirect, not to a missing page', () => {
    // Redirects run before rewrites; this one is matched first.
    expect(apply(redirects, '/projects/askar')).toBe('/work/askar')
  })
})

describe('redirects', () => {
  it('send /en and everything under it to the bare URL', () => {
    expect(apply(redirects, '/en')).toBe('/')
    expect(apply(redirects, '/en/work/askar')).toBe('/work/askar')
    expect(apply(redirects, '/en/')).toBe('/')
  })

  it('send every old case study to a page that exists', () => {
    const slugs = new Set(pages.map((p) => p.slug))
    for (const slug of ['askar', 'brasserie-licorne', 'filedrop', 'wattwiller']) {
      const to = apply(redirects, `/projects/${slug}`)
      expect(to).toBe(`/work/${slug}`)
      expect(slugs.has(slug)).toBe(true)
    }
  })

  it('send the old WebGPU pages to their experiments in the Press Room', () => {
    const slugs = new Set(experiments.map((e) => e.slug))
    for (const [from, slug] of [
      ['/donut', 'donut'],
      // The globe came back (D-057).
      ['/performancetest', 'flow-globe'],
    ]) {
      expect(apply(redirects, from)).toBe(`/lab/${slug}`)
      expect(slugs.has(slug)).toBe(true)
    }
  })

  it('are all permanent', () => {
    for (const r of redirects) expect(r.permanent).toBe(true)
  })
})
