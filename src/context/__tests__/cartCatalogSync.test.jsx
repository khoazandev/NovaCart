import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '../AuthContext.jsx'
import { CartProvider, useCart } from '../CartContext.jsx'
import { ProductProvider, useProducts } from '../ProductContext.jsx'
import CheckoutPage from '../../pages/CheckoutPage.jsx'
import OrderSuccessPage from '../../pages/OrderSuccessPage.jsx'

function SyncHarness() {
  const { products, updateProduct, deleteProduct } = useProducts()
  const { items, subtotal, addItem } = useCart()
  const firstProduct = products[0]
  const secondProduct = products[1]

  return (
    <div>
      <button type="button" onClick={() => addItem(firstProduct)}>
        Add first
      </button>
      <button type="button" onClick={() => addItem(secondProduct)}>
        Add second
      </button>
      <button
        type="button"
        onClick={() =>
          updateProduct({ ...firstProduct, price: 25, stock: 1 })
        }
      >
        Edit first
      </button>
      <button type="button" onClick={() => deleteProduct(secondProduct.id)}>
        Delete second
      </button>
      <div data-testid="cart-json">{JSON.stringify(items)}</div>
      <div data-testid="cart-subtotal">{subtotal}</div>
    </div>
  )
}

function StockInspector({ productId }) {
  const { products } = useProducts()
  const product = products.find((item) => String(item.id) === String(productId))
  return <div data-testid="product-stock">{product?.stock ?? 'missing'}</div>
}

describe('Cart catalog sync & checkout stock/order flow', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('updates price, clamps quantity, and removes deleted products in live cart', () => {
    render(
      <ProductProvider>
        <CartProvider>
          <SyncHarness />
        </CartProvider>
      </ProductProvider>,
    )

    fireEvent.click(screen.getByText('Add first'))
    fireEvent.click(screen.getByText('Add first'))
    fireEvent.click(screen.getByText('Add second'))

    let items = JSON.parse(screen.getByTestId('cart-json').textContent)
    expect(items).toHaveLength(2)
    expect(items[0].quantity).toBe(2)

    // Edit first product: price -> 25, stock -> 1 (clamps quantity 2 -> 1)
    fireEvent.click(screen.getByText('Edit first'))
    items = JSON.parse(screen.getByTestId('cart-json').textContent)
    expect(items[0].price).toBe(25)
    expect(items[0].quantity).toBe(1)

    // Delete second product: removed from cart
    fireEvent.click(screen.getByText('Delete second'))
    items = JSON.parse(screen.getByTestId('cart-json').textContent)
    expect(items).toHaveLength(1)
    expect(screen.getByTestId('cart-subtotal').textContent).toBe('25')
  })

  it('pre-fills checkout user info, deducts stock, and isolates last order per user', async () => {
    const alice = {
      id: 'user-alice',
      name: 'Alice Nguyen',
      email: 'alice@example.com',
      role: 'customer',
    }
    window.localStorage.setItem('novacart_user', JSON.stringify(alice))
    window.localStorage.setItem(
      'novacart_cart',
      JSON.stringify({
        items: [
          {
            id: 1,
            name: 'Everyday Backpack',
            category: 'Bags',
            price: 59.99,
            imageLabel: 'Bag',
            description: 'Backpack',
            stock: 12,
            rating: 4.6,
            quantity: 2,
          },
        ],
      }),
    )

    render(
      <MemoryRouter initialEntries={['/checkout']}>
        <AuthProvider>
          <ProductProvider>
            <CartProvider>
              <StockInspector productId={1} />
              <Routes>
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-success" element={<OrderSuccessPage />} />
              </Routes>
            </CartProvider>
          </ProductProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    // Pre-filled from logged-in user
    expect(screen.getByLabelText('Full name').value).toBe('Alice Nguyen')
    expect(screen.getByLabelText('Email').value).toBe('alice@example.com')
    expect(screen.getByTestId('product-stock').textContent).toBe('12')

    fireEvent.change(screen.getByLabelText('Phone'), {
      target: { value: '0912345678' },
    })
    fireEvent.change(screen.getByLabelText('Address'), {
      target: { value: '123 Le Loi' },
    })
    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: 'HCMC' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Place order' }))
    })

    // Stock deducted from 12 -> 10
    expect(screen.getByTestId('product-stock').textContent).toBe('10')
    expect(screen.getByText('Thank you for your order.')).toBeTruthy()

    // Stored under Alice's own key with UUID order id
    const storedAliceOrder = JSON.parse(
      window.localStorage.getItem('novacart_last_order_user-alice'),
    )
    expect(storedAliceOrder.id).toMatch(/^NC-[0-9a-f-]{36}$/i)
    expect(storedAliceOrder.customer.email).toBe('alice@example.com')
    expect(window.localStorage.getItem('novacart_last_order')).toBeNull()

    // Another user does not see Alice's stored order
    cleanup()
    window.localStorage.setItem(
      'novacart_user',
      JSON.stringify({
        id: 'user-bob',
        name: 'Bob Tran',
        email: 'bob@example.com',
        role: 'customer',
      }),
    )

    render(
      <MemoryRouter initialEntries={['/order-success']}>
        <AuthProvider>
          <OrderSuccessPage />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(screen.getByText('No recent order')).toBeTruthy()
  })
})
