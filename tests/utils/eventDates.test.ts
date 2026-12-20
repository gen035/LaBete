import { describe, expect, it } from 'vitest'
import { isEventOngoing, montrealToday } from '~/utils/eventDates'

describe('montrealToday', () => {
  it('uses the Montreal calendar day, not UTC', () => {
    // 03:00 UTC on Dec 20 is still 22:00 on Dec 19 in Montreal (EST, UTC-5).
    expect(montrealToday(new Date('2026-12-20T03:00:00Z'))).toBe('2026-12-19')
    // Summer time (EDT, UTC-4): 03:59 UTC is 23:59 the day before; 04:00 UTC is midnight.
    expect(montrealToday(new Date('2026-07-02T03:59:00Z'))).toBe('2026-07-01')
    expect(montrealToday(new Date('2026-07-02T04:00:00Z'))).toBe('2026-07-02')
  })
})

describe('isEventOngoing', () => {
  it('is ongoing on the first day, a middle day and the last day', () => {
    expect(isEventOngoing('2026-12-18', '2026-12-20', new Date('2026-12-18T05:00:00Z'))).toBe(true)
    expect(isEventOngoing('2026-12-18', '2026-12-20', new Date('2026-12-19T17:00:00Z'))).toBe(true)
    expect(isEventOngoing('2026-12-18', '2026-12-20', new Date('2026-12-21T04:59:00Z'))).toBe(true)
  })

  it('is not ongoing the day before or the day after, by Montreal day', () => {
    // 04:59 UTC on Dec 18 is still Dec 17 in Montreal.
    expect(isEventOngoing('2026-12-18', '2026-12-20', new Date('2026-12-18T04:59:00Z'))).toBe(false)
    // 05:00 UTC on Dec 21 is Dec 21 in Montreal.
    expect(isEventOngoing('2026-12-18', '2026-12-20', new Date('2026-12-21T05:00:00Z'))).toBe(false)
  })

  it('treats a missing end date as a one-day event', () => {
    expect(isEventOngoing('2026-12-19', null, new Date('2026-12-19T15:00:00Z'))).toBe(true)
    expect(isEventOngoing('2026-12-19', undefined, new Date('2026-12-20T15:00:00Z'))).toBe(false)
  })

  it('is never ongoing without a start date', () => {
    expect(isEventOngoing(null, '2026-12-20', new Date('2026-12-19T15:00:00Z'))).toBe(false)
  })
})
