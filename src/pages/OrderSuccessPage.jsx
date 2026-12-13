import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { formatCurrency } from '../utils/formatCurrency.js'
import { getLastOrderStorageKey, isValidOrder } from '../utils/orderStorage.js'

function getStoredOrder(userId) {
  try {
    const storedOrder = window.localStorage.getItem(
      getLastOrderStorageKey(userId),
    )
    const parsedOrder = storedOrder ? JSON.parse(storedOrder) : null
    return isValidOrder(parsedOrder) ? parsedOrder : null
  } catch {
    return null
  }
}

function OrderSuccessPage() {
  const { user } = useAuth()
  const location = useLocation()
  const stateOrder = location.state?.order
  const order = isValidOrder(stateOrder) ? stateOrder : getStoredOrder(user?.id)

  if (!order) {
    return (
      <section className="page-section">
        <div className="container narrow-container">
          <div className="state-box">
            <p className="eyebrow">Order</p>
            <h1>No recent order</h1>
            <p>Place a mock order first to view the success screen.</p>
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
      <div className="container narrow-container">
        <div className="success-panel">
          <p className="eyebrow">Order placed</p>
          <h1>Thank you for your order.</h1>
          <p>
            Order <strong>#{order.id}</strong> has been created for{' '}
            <strong>{order.customer.fullName}</strong>.
          </p>

          <div className="success-details">
            <div>
              <span>Email</span>
              <strong>{order.customer.email}</strong>
            </div>
            <div>
              <span>Delivery address</span>
              <strong>
                {order.customer.address}, {order.customer.city}
              </strong>
            </div>
            <div>
              <span>Total paid</span>
              <strong>{formatCurrency(order.totals.total)}</strong>
            </div>
          </div>

          <Link to="/products" className="button">
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  )
}

export default OrderSuccessPage
