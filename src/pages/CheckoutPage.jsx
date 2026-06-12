import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CheckoutForm from '../components/checkout/CheckoutForm.jsx'
import OrderSummary from '../components/checkout/OrderSummary.jsx'
import { useCart } from '../context/CartContext.jsx'
import { calculateCartTotals } from '../utils/cartTotals.js'

const LAST_ORDER_KEY = 'novacart_last_order'

const initialFormValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
}

function validateCheckoutForm(values) {
  const nextErrors = {}
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!values.fullName.trim()) {
    nextErrors.fullName = 'Full name is required.'
  }

  if (!values.email.trim()) {
    nextErrors.email = 'Email is required.'
  } else if (!emailPattern.test(values.email)) {
    nextErrors.email = 'Please enter a valid email address.'
  }

  if (!values.phone.trim()) {
    nextErrors.phone = 'Phone number is required.'
  } else if (values.phone.trim().length < 8) {
    nextErrors.phone = 'Phone number must have at least 8 characters.'
  }

  if (!values.address.trim()) {
    nextErrors.address = 'Address is required.'
  }

  if (!values.city.trim()) {
    nextErrors.city = 'City is required.'
  }

  return nextErrors
}

function createOrder(items, totals, customer) {
  return {
    id: `NC${Date.now()}`,
    items,
    totals,
    customer,
    createdAt: new Date().toISOString(),
  }
}

function CheckoutPage() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState(initialFormValues)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const totals = calculateCartTotals(items)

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

    const validationErrors = validateCheckoutForm(formValues)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    const order = createOrder(items, totals, {
      fullName: formValues.fullName.trim(),
      email: formValues.email.trim(),
      phone: formValues.phone.trim(),
      address: formValues.address.trim(),
      city: formValues.city.trim(),
    })

    try {
      window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order))
    } catch {
      // The success page still receives the order through router state.
    }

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
