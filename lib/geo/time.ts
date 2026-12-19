// Time zones of the Route's two clocks. The offset is read from the browser's
// time-zone data rather than written down: Strasbourg is UTC+1 in winter and
// UTC+2 in summer, Hanoi UTC+7 all year.

/** The zone's offset from UTC at `date`, as "UTC+7", "UTC+5:30" or "UTC". */
export function utcOffset(timeZone: string, date: Date): string {
  const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName')
  // "GMT+7", "GMT+5:30", and "GMT" or "GMT+0" for UTC itself.
  const offset = (part?.value ?? 'GMT').replace(/^(GMT|UTC)/, 'UTC')
  return offset === 'UTC+0' ? 'UTC' : offset
}

/** "14:05" in the zone, 24-hour clock. */
export function clockTime(timeZone: string, date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(date)
}
