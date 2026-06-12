import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { calculateCartTotals } from '../utils/cartTotals.js'

const CartContext = createContext(null)
const CART_STORAGE_KEY = 'novacart_cart'

const initialState = {
  items: [],
}

function loadCartFromStorage() {
  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY)
    const parsedCart = storedCart ? JSON.parse(storedCart) : initialState

    return Array.isArray(parsedCart.items) ? parsedCart : initialState
  } catch {
    return initialState
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const product = action.payload
      const existingItem = state.items.find((item) => item.id === product.id)

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === product.id
              ? { ...item, quantity: Math.min(item.quantity + 1, item.stock) }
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
        items: state.items.filter((item) => item.id !== action.payload),
      }

    case 'INCREASE_QUANTITY':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload
            ? { ...item, quantity: Math.min(item.quantity + 1, item.stock) }
            : item,
        ),
      }

    case 'DECREASE_QUANTITY':
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.payload
              ? { ...item, quantity: item.quantity - 1 }
              : item,
          )
          .filter((item) => item.quantity > 0),
      }

    case 'CLEAR_CART':
      return initialState

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState, loadCartFromStorage)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Cart still works in memory if localStorage is unavailable.
    }
  }, [state])

  const cartSummary = useMemo(() => {
    return calculateCartTotals(state.items)
  }, [state.items])

  const value = useMemo(
    () => ({
      items: state.items,
      totalItems: cartSummary.totalItems,
      subtotal: cartSummary.subtotal,
      shippingFee: cartSummary.shippingFee,
      total: cartSummary.total,
      addItem: (product) => dispatch({ type: 'ADD_ITEM', payload: product }),
      removeItem: (productId) =>
        dispatch({ type: 'REMOVE_ITEM', payload: productId }),
      increaseQuantity: (productId) =>
        dispatch({ type: 'INCREASE_QUANTITY', payload: productId }),
      decreaseQuantity: (productId) =>
        dispatch({ type: 'DECREASE_QUANTITY', payload: productId }),
      clearCart: () => dispatch({ type: 'CLEAR_CART' }),
    }),
    [
      cartSummary.shippingFee,
      cartSummary.subtotal,
      cartSummary.total,
      cartSummary.totalItems,
      state.items,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }

  return context
}
