import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { products as defaultProducts } from '../data/products.js'

const ProductContext = createContext(null)
const PRODUCT_STORAGE_KEY = 'novacart_products'

const initialState = {
  products: defaultProducts,
}

function isValidProduct(product) {
  return Boolean(
    product &&
      typeof product === 'object' &&
      product.id != null &&
      typeof product.name === 'string' &&
      typeof product.category === 'string' &&
      typeof product.imageLabel === 'string' &&
      typeof product.description === 'string' &&
      Number.isFinite(product.price) &&
      Number.isInteger(product.stock) &&
      product.stock >= 0 &&
      Number.isFinite(product.rating),
  )
}

function loadProductsFromStorage() {
  try {
    const storedProducts = window.localStorage.getItem(PRODUCT_STORAGE_KEY)
    const parsedProducts = storedProducts ? JSON.parse(storedProducts) : null

    if (
      Array.isArray(parsedProducts) &&
      parsedProducts.every(isValidProduct)
    ) {
      return { products: parsedProducts }
    }

    return initialState
  } catch {
    return initialState
  }
}

function productReducer(state, action) {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return {
        ...state,
        products: [action.payload, ...state.products],
      }

    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((product) =>
          String(product.id) === String(action.payload.id)
            ? action.payload
            : product,
        ),
      }

    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(
          (product) => String(product.id) !== String(action.payload),
        ),
      }

    case 'DEDUCT_STOCK': {
      const orderItems = Array.isArray(action.payload) ? action.payload : []
      if (orderItems.length === 0) {
        return state
      }

      const quantityById = new Map()
      for (const item of orderItems) {
        if (!item || item.id == null || !Number.isInteger(item.quantity) || item.quantity <= 0) {
          continue
        }
        const key = String(item.id)
        quantityById.set(key, (quantityById.get(key) ?? 0) + item.quantity)
      }

      if (quantityById.size === 0) {
        return state
      }

      return {
        ...state,
        products: state.products.map((product) => {
          const orderedQty = quantityById.get(String(product.id))
          if (!orderedQty) {
            return product
          }

          return {
            ...product,
            stock: Math.max(0, product.stock - orderedQty),
          }
        }),
      }
    }

    case 'RESET_PRODUCTS':
      return initialState

    default:
      return state
  }
}

export function ProductProvider({ children }) {
  const [state, dispatch] = useReducer(
    productReducer,
    initialState,
    loadProductsFromStorage,
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(state.products),
      )
    } catch {
      // The app can still show in-memory products if localStorage is unavailable.
    }
  }, [state.products])

  const value = useMemo(
    () => ({
      products: state.products,
      addProduct: (product) => dispatch({ type: 'ADD_PRODUCT', payload: product }),
      updateProduct: (product) =>
        dispatch({ type: 'UPDATE_PRODUCT', payload: product }),
      deleteProduct: (productId) =>
        dispatch({ type: 'DELETE_PRODUCT', payload: productId }),
      deductStock: (orderItems) =>
        dispatch({ type: 'DEDUCT_STOCK', payload: orderItems }),
      resetProducts: () => dispatch({ type: 'RESET_PRODUCTS' }),
    }),
    [state.products],
  )

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductContext)

  if (!context) {
    throw new Error('useProducts must be used inside ProductProvider')
  }

  return context
}
