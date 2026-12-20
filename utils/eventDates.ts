// Event start/end dates are calendar days ("YYYY-MM-DD", Prismic Date fields) in Montreal time.
// America/Toronto is the canonical IANA zone for Montreal (America/Montreal is a deprecated alias).
const montrealDayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

/** Today's date in Montreal as "YYYY-MM-DD", whatever the server's or visitor's time zone. */
export function montrealToday(now: Date = new Date()): string {
  const parts = Object.fromEntries(montrealDayFormat.formatToParts(now).map(part => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

/** True from the start day through the end day (inclusive), by Montreal calendar day. A missing end date means a one-day event. */
export function isEventOngoing(startDate?: string | null, endDate?: string | null, now: Date = new Date()): boolean {
  if (!startDate) return false
  const today = montrealToday(now)
  return startDate <= today && today <= (endDate || startDate)
}
