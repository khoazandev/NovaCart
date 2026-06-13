import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { products as defaultProducts } from '../data/products.js'

const ProductContext = createContext(null)
const PRODUCT_STORAGE_KEY = 'novacart_products'

const initialState = {
  products: defaultProducts,
}

function loadProductsFromStorage() {
  try {
    const storedProducts = window.localStorage.getItem(PRODUCT_STORAGE_KEY)
    const parsedProducts = storedProducts ? JSON.parse(storedProducts) : null

    return {
      products: Array.isArray(parsedProducts) ? parsedProducts : defaultProducts,
    }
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
          product.id === action.payload.id ? action.payload : product,
        ),
      }

    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((product) => product.id !== action.payload),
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
