import { describe, expect, it } from 'vitest'
import { contactChannel } from '~/utils/contactChannel'

describe('contactChannel', () => {
  it.each([
    ['tel:+15145185062', 'phone'],
    ['mailto:johanne@la-bete.com', 'email'],
    ['https://www.messenger.com/t/labetecreationdapparats', 'messenger'],
    ['https://m.me/labetecreationdapparats', 'messenger'],
    ['https://www.facebook.com/labetecreationdapparats', 'facebook'],
    ['https://www.instagram.com/labetecreation/', 'instagram']
  ])('reads %s as %s', (url, channel) => {
    expect(contactChannel(url)).toBe(channel)
  })

  it.each([
    'https://www.etsy.com/ca/shop/labetecreations',
    // A known domain elsewhere than in the hostname, or only as its suffix, is not a match.
    'https://example.com/?next=https://facebook.com',
    'https://notinstagram.com/labetecreation',
    'www.facebook.com/labetecreationdapparats',
    'http://',
    ''
  ])('falls back to a generic link for %j', (url) => {
    expect(contactChannel(url)).toBe('link')
  })

  it('falls back to a generic link when there is none', () => {
    expect(contactChannel(undefined)).toBe('link')
    expect(contactChannel(null)).toBe('link')
  })
})
