import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import {
  cartReducer,
  initialCartState,
  isValidCartItem,
  syncCartItems,
} from '../utils/cartReducer.js'
import { calculateCartTotals } from '../utils/cartTotals.js'
import { useProducts } from './ProductContext.jsx'

const CartContext = createContext(null)
const CART_STORAGE_KEY = 'novacart_cart'

function loadCartFromStorage(products) {
  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY)
    const parsedCart = storedCart ? JSON.parse(storedCart) : initialCartState

    if (!parsedCart || !Array.isArray(parsedCart.items)) {
      return initialCartState
    }

    const validItems = parsedCart.items.filter(isValidCartItem)
    return {
      items: syncCartItems(validItems, products),
    }
  } catch {
    return initialCartState
  }
}

export function CartProvider({ children }) {
  const { products } = useProducts()
  const [state, dispatch] = useReducer(
    cartReducer,
    products,
    loadCartFromStorage,
  )

  useEffect(() => {
    dispatch({ type: 'SYNC_WITH_PRODUCTS', payload: products })
  }, [products])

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
