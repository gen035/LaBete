export type ContactChannel = 'phone' | 'email' | 'messenger' | 'facebook' | 'instagram' | 'link'

const SCHEMES: Record<string, ContactChannel> = {
  'tel:': 'phone',
  'mailto:': 'email'
}

const DOMAINS: [string, ContactChannel][] = [
  ['messenger.com', 'messenger'],
  ['m.me', 'messenger'],
  ['facebook.com', 'facebook'],
  ['instagram.com', 'instagram']
]

/** Kind of contact a link leads to, from its scheme and hostname; `link` when unknown. */
export function contactChannel(url?: string | null): ContactChannel {
  if (!url) return 'link'
  let parsed: URL
  try {
    // Not URL.canParse: missing before iOS 17.
    parsed = new URL(url)
  } catch {
    return 'link'
  }
  const { protocol, hostname } = parsed
  const byScheme = SCHEMES[protocol]
  if (byScheme) return byScheme
  if (protocol !== 'http:' && protocol !== 'https:') return 'link'
  return DOMAINS.find(([domain]) => hostname === domain || hostname.endsWith(`.${domain}`))?.[1] ?? 'link'
}
