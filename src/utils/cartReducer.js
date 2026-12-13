export const initialCartState = {
  items: [],
}

export function isValidCartItem(item) {
  return Boolean(
    item &&
      typeof item === 'object' &&
      item.id != null &&
      typeof item.name === 'string' &&
      Number.isFinite(item.price) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      Number.isInteger(item.stock) &&
      item.stock >= 0,
  )
}

function isSameCartItem(first, second) {
  return (
    String(first.id) === String(second.id) &&
    first.name === second.name &&
    first.category === second.category &&
    first.price === second.price &&
    first.imageLabel === second.imageLabel &&
    first.description === second.description &&
    first.stock === second.stock &&
    first.rating === second.rating &&
    first.quantity === second.quantity
  )
}

export function syncCartItems(items, products) {
  if (!Array.isArray(items) || items.length === 0) {
    return items
  }

  if (!Array.isArray(products)) {
    return items
  }

  const productMap = new Map(
    products.map((product) => [String(product.id), product]),
  )

  const syncedItems = []

  for (const item of items) {
    const product = productMap.get(String(item.id))

    if (!product || !Number.isInteger(product.stock) || product.stock <= 0) {
      continue
    }

    const quantity = Math.min(item.quantity, product.stock)

    if (quantity <= 0) {
      continue
    }

    syncedItems.push({
      ...product,
      quantity,
    })
  }

  if (
    syncedItems.length === items.length &&
    syncedItems.every((item, index) => isSameCartItem(item, items[index]))
  ) {
    return items
  }

  return syncedItems
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const product = action.payload

      if (!product || !Number.isInteger(product.stock) || product.stock <= 0) {
        return state
      }

      const existingItem = state.items.find(
        (item) => String(item.id) === String(product.id),
      )

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            String(item.id) === String(product.id)
              ? {
                  ...item,
                  ...product,
                  quantity: Math.min(item.quantity + 1, product.stock),
                }
              : item,
          ),
        }
      }

      return {
        ...state,
        items: [...state.items, { ...product, quantity: 1 }],
      }
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(
          (item) => String(item.id) !== String(action.payload),
        ),
      }

    case 'INCREASE_QUANTITY':
      return {
        ...state,
        items: state.items.map((item) =>
          String(item.id) === String(action.payload) &&
          item.quantity < item.stock
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      }

    case 'DECREASE_QUANTITY':
      return {
        ...state,
        items: state.items
          .map((item) =>
            String(item.id) === String(action.payload)
              ? { ...item, quantity: item.quantity - 1 }
              : item,
          )
          .filter((item) => item.quantity > 0),
      }

    case 'SYNC_WITH_PRODUCTS': {
      const nextItems = syncCartItems(state.items, action.payload)

      if (nextItems === state.items) {
        return state
      }

      return {
        ...state,
        items: nextItems,
      }
    }

    case 'CLEAR_CART':
      return initialCartState

    default:
      return state
  }
}
