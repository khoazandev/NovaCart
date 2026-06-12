import { Link } from 'react-router-dom'
import { calculateShippingFee } from '../../utils/cartTotals.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function CartSummary({ subtotal, totalItems, onClearCart }) {
  const shippingFee = calculateShippingFee(subtotal)
  const total = subtotal + shippingFee

  return (
    <aside className="cart-summary">
      <h2>Order summary</h2>

      <div className="summary-row">
        <span>Items</span>
        <span>{totalItems}</span>
      </div>
      <div className="summary-row">
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span>{formatCurrency(shippingFee)}</span>
      </div>
      <div className="summary-row summary-total">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </div>

      <Link to="/checkout" className="button cart-checkout-button">
        Proceed to checkout
      </Link>
      <button
        type="button"
        className="button button-secondary cart-clear-button"
        onClick={onClearCart}
      >
        Clear cart
      </button>
    </aside>
  )
}

export default CartSummary
