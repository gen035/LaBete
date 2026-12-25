import { describe, expect, it } from 'vitest'
import { cartTotals } from '~/utils/cartTotals'

describe('cartTotals', () => {
  it.each([
    [0, false, 200, 0],
    [199.99, false, 0.01, 0.99995],
    [200, true, 0, 1],
    [225, true, 0, 1],
  ])('gives the free shipping state at %s', (sub_total, qualifies, amountLeft, progress) => {
    expect(cartTotals({ sub_total }).freeShipping).toEqual({ qualifies, amountLeft, progress })
  })

  it('compares the threshold after discounts', () => {
    expect(cartTotals({ sub_total: 205, discount_total: 10 })).toEqual({
      subtotal: 205,
      discount: 10,
      estimatedTotal: 195,
      freeShipping: { qualifies: false, amountLeft: 5, progress: 0.975 },
    })
  })

  it.each([null, {}])('counts missing amounts as 0 for %j', (cart) => {
    expect(cartTotals(cart)).toEqual({
      subtotal: 0,
      discount: 0,
      estimatedTotal: 0,
      freeShipping: { qualifies: false, amountLeft: 200, progress: 0 },
    })
  })

  // Carts as Swell returned them, taxes and shipping included
  it.each([
    [{ sub_total: 125, discount_total: 0, tax_total: 18.7188, shipment_total: 5, grand_total: 148.72 }, 125, 75],
    [{ sub_total: 120, discount_total: 10, tax_total: 16.4726, shipment_total: 20, grand_total: 146.47 }, 110, 90],
    [{ sub_total: 375, discount_total: 4.5, grand_total: 370.5 }, 370.5, 0],
  ])('leaves taxes and shipping out of %j', (cart, estimatedTotal, amountLeft) => {
    const totals = cartTotals(cart)

    expect(totals.subtotal).toBe(cart.sub_total)
    expect(totals.estimatedTotal).toBe(estimatedTotal)
    expect(totals.freeShipping.amountLeft).toBe(amountLeft)
  })
})
