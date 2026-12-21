import { describe, expect, it } from 'vitest'
import { formatWhole, scriptBytes, tickFrame, toKB, type FrameWindow } from './metrics'

function run(times: number[]) {
  let w: FrameWindow | null = null
  const out: number[] = []
  for (const t of times) {
    const r = tickFrame(w, t)
    w = r.window
    if (r.fps !== null) out.push(r.fps)
  }
  return out
}

describe('tickFrame', () => {
  it('gives 60 for frames every 16.67 ms over a second', () => {
    const times = Array.from({ length: 62 }, (_, i) => i * (1000 / 60))
    expect(run(times)).toEqual([60])
  })

  it('gives 120 on a 120 Hz screen', () => {
    const times = Array.from({ length: 122 }, (_, i) => i * (1000 / 120))
    expect(run(times)).toEqual([120])
  })

  it('starts over after a pause instead of counting it as slow frames', () => {
    const before = Array.from({ length: 30 }, (_, i) => i * 16)
    const after = Array.from({ length: 64 }, (_, i) => 5000 + i * 16)
    expect(run([...before, ...after])).toEqual([63])
  })
})

describe('scriptBytes', () => {
  it('sums the compressed scripts, each URL once, and ignores the rest', () => {
    const entries = [
      { name: 'https://a.dev/_next/static/chunks/a.js', initiatorType: 'script', encodedBodySize: 1000 },
      { name: 'https://a.dev/_next/static/chunks/a.js', initiatorType: 'script', encodedBodySize: 1000 },
      { name: 'https://a.dev/_next/static/chunks/b.js?v=1', initiatorType: 'link', encodedBodySize: 500 },
      { name: 'https://a.dev/photo.avif', initiatorType: 'img', encodedBodySize: 90_000 },
      { name: 'https://a.dev/app.css', initiatorType: 'link', encodedBodySize: 4000 },
    ]
    expect(scriptBytes(entries)).toBe(1500)
    expect(toKB(1536)).toBe(1.5)
  })
})

describe('formatWhole', () => {
  it('groups digits the way each language does', () => {
    expect(formatWhole(1127.6, 'en')).toBe('1,128')
    expect(formatWhole(1127.6, 'fr').replace(/\s/g, ' ')).toBe('1 128')
  })
})
