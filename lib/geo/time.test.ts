import { describe, expect, it } from 'vitest'
import { clockTime, utcOffset } from './time'

describe('time zones', () => {
  const winter = new Date('2026-01-15T12:00:00Z')
  const summer = new Date('2026-07-15T12:00:00Z')

  it('reads the offsets of Strasbourg and Hanoi', () => {
    expect(utcOffset('Europe/Paris', winter)).toBe('UTC+1')
    expect(utcOffset('Europe/Paris', summer)).toBe('UTC+2')
    expect(utcOffset('Asia/Ho_Chi_Minh', winter)).toBe('UTC+7')
    expect(utcOffset('Asia/Ho_Chi_Minh', summer)).toBe('UTC+7')
    expect(utcOffset('UTC', winter)).toBe('UTC')
  })

  it('tells the time on a 24-hour clock', () => {
    expect(clockTime('Europe/Paris', winter)).toBe('13:00')
    expect(clockTime('Asia/Ho_Chi_Minh', winter)).toBe('19:00')
  })
})
