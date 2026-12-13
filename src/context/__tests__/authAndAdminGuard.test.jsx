import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from '../../components/layout/ErrorBoundary.jsx'
import AppRoutes from '../../routes/AppRoutes.jsx'
import { AuthProvider } from '../AuthContext.jsx'
import { CartProvider } from '../CartContext.jsx'
import { ProductProvider } from '../ProductContext.jsx'

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function ThrowingChild() {
  throw new Error('Render crash')
}

describe('Auth roles, SHA-256 storage, Admin guard, and ErrorBoundary', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('redirects unauthenticated users from /admin to /login', async () => {
    renderApp('/admin')
    expect(
      await screen.findByRole('heading', { name: 'Login' }),
    ).toBeTruthy()
  })

  it('registers customer role without plain-text password and blocks /admin', async () => {
    renderApp('/register')

    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: 'Customer One' },
    })
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'secret123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(screen.getByText('Hi, Customer One')).toBeTruthy()
    })

    // Admin link must be hidden for customer role
    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull()

    // Passwords must not be stored in plain text in localStorage
    const rawUsers = window.localStorage.getItem('novacart_users')
    expect(rawUsers).not.toContain('secret123')
    const users = JSON.parse(rawUsers)
    const created = users.find((u) => u.email === 'customer@example.com')
    expect(created.role).toBe('customer')
    expect(created.password).toBeUndefined()
    expect(created.passwordSalt).toBeTruthy()
    expect(created.passwordHash).toHaveLength(64)
    expect(created.id).toMatch(/^[0-9a-f-]{36}$/i)

    // Trying to visit /admin as customer redirects away from /admin
    cleanup()
    renderApp('/admin')
    expect(
      await screen.findByRole('heading', {
        name: 'Shop clean, useful products for everyday life.',
      }),
    ).toBeTruthy()
  })

  it('allows seeded demo admin to log in, see Admin link, and access /admin', async () => {
    renderApp('/login')

    fireEvent.change(await screen.findByLabelText('Email'), {
      target: { value: 'admin@novacart.demo' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'admin123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(screen.getByText('Hi, NovaCart Admin')).toBeTruthy()
    })

    const adminLink = screen.getByRole('link', { name: 'Admin' })
    expect(adminLink).toBeTruthy()

    fireEvent.click(adminLink)
    expect(
      await screen.findByRole('heading', { name: 'Product management' }),
    ).toBeTruthy()

    const rawUsers = window.localStorage.getItem('novacart_users')
    expect(rawUsers).not.toContain('admin123')
  })

  it('catches render errors in ErrorBoundary and renders fallback UI', () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    render(
      <MemoryRouter>
        <ErrorBoundary>
          <ThrowingChild />
        </ErrorBoundary>
      </MemoryRouter>,
    )

    expect(screen.getByRole('alert')).toBeTruthy()
    expect(
      screen.getByRole('heading', { name: 'Unexpected application error' }),
    ).toBeTruthy()

    consoleErrorSpy.mockRestore()
  })
})
