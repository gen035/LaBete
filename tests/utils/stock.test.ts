import { describe, expect, it } from 'vitest'
import { productJsonLd } from '~/utils/productSeo'
import { isInStock } from '~/utils/stock'

describe('isInStock', () => {
  it('goes by a numeric level over the status', () => {
    expect(isInStock({ stock_level: 1, stock_status: 'out_of_stock' })).toBe(true)
    expect(isInStock({ stock_level: 0, stock_status: 'in_stock' })).toBe(false)
  })

  it.each([null, undefined])('goes by the status when the level is %s', (stock_level) => {
    expect(isInStock({ stock_level, stock_status: 'in_stock' })).toBe(true)
    expect(isInStock({ stock_level, stock_status: 'out_of_stock' })).toBe(false)
    expect(isInStock({ stock_level })).toBe(false)
  })

  it('announces the same availability in the JSON-LD', () => {
    expect(productJsonLd({ stock_level: null, stock_status: 'in_stock' }, 'https://x').offers.availability)
      .toBe('https://schema.org/InStock')
  })
})
