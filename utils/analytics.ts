// Google sets its cookies on the domain without `www`, and only an identical domain removes them.
export function clearAnalyticsCookies() {
  const domain = location.hostname.replace(/^www\./, '')
  for (const pair of document.cookie.split('; ')) {
    const name = pair.split('=')[0] ?? ''
    if (!/^_(ga|gid|gat)(_|$)/.test(name)) continue
    document.cookie = `${name}=; Max-Age=0; Path=/`
    document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`
  }
}
