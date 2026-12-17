import { describe, expect, it } from 'vitest'
import { isScrollLocked, lockScroll, onScrollLock } from './scroll-lock'

describe('scroll lock', () => {
  it('stays locked until every lock is released, once each', () => {
    const events: boolean[] = []
    const off = onScrollLock((locked) => events.push(locked))
    const a = lockScroll()
    const b = lockScroll()
    a()
    a()
    expect(isScrollLocked()).toBe(true)
    b()
    expect(isScrollLocked()).toBe(false)
    expect(events).toEqual([true, false])
    off()
  })
})
