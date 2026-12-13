import { describe, expect, it } from 'vitest'
import { calculateCartTotals, calculateShippingFee } from '../cartTotals.js'

describe('cartTotals', () => {
  it('returns zero totals and zero shipping for an empty cart', () => {
    expect(calculateShippingFee(0)).toBe(0)
    expect(calculateCartTotals([])).toEqual({
      subtotal: 0,
      totalItems: 0,
      shippingFee: 0,
      total: 0,
    })
  })

  it('calculates subtotal, item count, flat shipping fee, and grand total', () => {
    const items = [
      { id: 1, price: 10, quantity: 2 },
      { id: 2, price: 5.5, quantity: 1 },
    ]

    expect(calculateShippingFee(25.5)).toBe(5)
    expect(calculateCartTotals(items)).toEqual({
      subtotal: 25.5,
      totalItems: 3,
      shippingFee: 5,
      total: 30.5,
    })
  })
})
