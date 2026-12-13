import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CheckoutForm from '../components/checkout/CheckoutForm.jsx'
import OrderSummary from '../components/checkout/OrderSummary.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useProducts } from '../context/ProductContext.jsx'
import { getLastOrderStorageKey } from '../utils/orderStorage.js'
import { validateCheckoutForm } from '../utils/validation.js'

function createInitialFormValues(user) {
  return {
    fullName: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    address: '',
    city: '',
  }
}

function createOrder(items, totals, customer, userId) {
  return {
    id: `NC-${crypto.randomUUID()}`,
    userId: userId ?? null,
    items,
    totals,
    customer,
    createdAt: new Date().toISOString(),
  }
}

function CheckoutPage() {
  const { user } = useAuth()
  const { deductStock } = useProducts()
  const { items, subtotal, totalItems, shippingFee, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState(() =>
    createInitialFormValues(user),
  )
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const totals = { subtotal, totalItems, shippingFee, total }

  function handleChange(event) {
    const { name, value } = event.target

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((currentErrors) => ({
        ...currentErrors,
        [name]: '',
      }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const validationErrors = validateCheckoutForm(formValues)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    const order = createOrder(
      items,
      totals,
      {
        fullName: formValues.fullName.trim(),
        email: formValues.email.trim(),
        phone: formValues.phone.trim(),
        address: formValues.address.trim(),
        city: formValues.city.trim(),
      },
      user?.id,
    )

    try {
      window.localStorage.setItem(
        getLastOrderStorageKey(user?.id),
        JSON.stringify(order),
      )
    } catch {
      // The success page still receives the order through router state.
    }

    deductStock(items)
    clearCart()
    navigate('/order-success', { state: { order } })
  }

  if (items.length === 0) {
    return (
      <section className="page-section">
        <div className="container narrow-container">
          <div className="state-box">
            <p className="eyebrow">Checkout</p>
            <h1>Your cart is empty</h1>
            <p>Add products to your cart before starting checkout.</p>
            <Link to="/products" className="button">
              Browse products
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Checkout</p>
          <h1>Checkout</h1>
          <p>Enter shipping details and review your mock order.</p>
        </div>

        <div className="checkout-layout">
          <CheckoutForm
            formValues={formValues}
            errors={errors}
            isSubmitting={isSubmitting}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
          <OrderSummary items={items} totals={totals} />
        </div>
      </div>
    </section>
  )
}

export default CheckoutPage
