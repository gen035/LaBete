import type { Cart } from '~/types/swell'

// Mirrors the Swell shipping rule for Canada (free from 200 $): change it with that rule.
export const FREE_SHIPPING_THRESHOLD = 200

export type CartTotals = {
  subtotal: number
  discount: number
  /** After discounts, before taxes and shipping. */
  estimatedTotal: number
  freeShipping: {
    qualifies: boolean
    amountLeft: number
    /** From 0 to 1. */
    progress: number
  }
}

// Sums are made in cents: 200 - 199.99 is not 0.01 in floating point
const toCents = (amount = 0) => Math.round(amount * 100)

// `grand_total` is left out on purpose: after a visit to checkout it includes taxes and shipping
export function cartTotals(cart?: Pick<Cart, 'sub_total' | 'discount_total'> | null): CartTotals {
  const subtotal = toCents(cart?.sub_total)
  const discount = toCents(cart?.discount_total)
  const estimated = subtotal - discount
  const threshold = toCents(FREE_SHIPPING_THRESHOLD)

  return {
    subtotal: subtotal / 100,
    discount: discount / 100,
    estimatedTotal: estimated / 100,
    // Compared after discounts, so free shipping is never promised too early
    freeShipping: {
      qualifies: estimated >= threshold,
      amountLeft: Math.max(threshold - estimated, 0) / 100,
      progress: Math.min(estimated / threshold, 1),
    },
  }
}
