import { describe, expect, it } from 'vitest'
import {
  cartReducer,
  initialCartState,
  syncCartItems,
} from '../cartReducer.js'

const sampleBackpack = {
  id: 1,
  name: 'Everyday Backpack',
  category: 'Bags',
  price: 59.99,
  imageLabel: 'Bag',
  description: 'Daily backpack',
  stock: 3,
  rating: 4.6,
}

const sampleLamp = {
  id: 'uuid-lamp-1',
  name: 'Minimal Desk Lamp',
  category: 'Home',
  price: 39.99,
  imageLabel: 'Lamp',
  description: 'Desk lamp',
  stock: 2,
  rating: 4.4,
}

describe('cartReducer', () => {
  it('adds a new item and increments existing item up to stock limit', () => {
    let state = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      payload: sampleLamp,
    })
    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantity).toBe(1)

    state = cartReducer(state, { type: 'ADD_ITEM', payload: sampleLamp })
    expect(state.items[0].quantity).toBe(2)

    state = cartReducer(state, { type: 'ADD_ITEM', payload: sampleLamp })
    expect(state.items[0].quantity).toBe(2)
  })

  it('ignores out-of-stock products on ADD_ITEM', () => {
    const outOfStock = { ...sampleBackpack, stock: 0 }
    const state = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      payload: outOfStock,
    })
    expect(state.items).toEqual([])
  })

  it('increases, decreases, removes, and clears items', () => {
    let state = {
      items: [
        { ...sampleBackpack, quantity: 2 },
        { ...sampleLamp, quantity: 1 },
      ],
    }

    state = cartReducer(state, { type: 'INCREASE_QUANTITY', payload: 1 })
    expect(state.items[0].quantity).toBe(3)

    // Cannot exceed stock
    state = cartReducer(state, { type: 'INCREASE_QUANTITY', payload: 1 })
    expect(state.items[0].quantity).toBe(3)

    // Decreasing quantity to 0 removes item
    state = cartReducer(state, {
      type: 'DECREASE_QUANTITY',
      payload: 'uuid-lamp-1',
    })
    expect(state.items).toHaveLength(1)

    state = cartReducer(state, { type: 'REMOVE_ITEM', payload: 1 })
    expect(state.items).toEqual([])

    state = cartReducer(
      { items: [{ ...sampleBackpack, quantity: 1 }] },
      { type: 'CLEAR_CART' },
    )
    expect(state).toEqual(initialCartState)
  })

  it('syncs cart items when catalog price changes, stock drops, or product is deleted', () => {
    const state = {
      items: [
        { ...sampleBackpack, quantity: 3 },
        { ...sampleLamp, quantity: 2 },
      ],
    }

    const updatedCatalog = [
      { ...sampleBackpack, price: 49.5, stock: 2, name: 'Backpack Pro' },
      // sampleLamp deleted from catalog
    ]

    const synced = cartReducer(state, {
      type: 'SYNC_WITH_PRODUCTS',
      payload: updatedCatalog,
    })

    expect(synced.items).toHaveLength(1)
    expect(synced.items[0]).toMatchObject({
      id: 1,
      name: 'Backpack Pro',
      price: 49.5,
      stock: 2,
      quantity: 2,
    })
  })

  it('removes items whose stock drops to 0 and keeps reference when unchanged', () => {
    const state = {
      items: [{ ...sampleBackpack, quantity: 2 }],
    }

    const unchanged = cartReducer(state, {
      type: 'SYNC_WITH_PRODUCTS',
      payload: [sampleBackpack],
    })
    expect(unchanged).toBe(state)

    const zeroStock = syncCartItems(state.items, [
      { ...sampleBackpack, stock: 0 },
    ])
    expect(zeroStock).toEqual([])
  })
})
