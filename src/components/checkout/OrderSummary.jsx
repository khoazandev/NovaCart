import { formatCurrency } from '../../utils/formatCurrency.js'

function OrderSummary({ items, totals }) {
  return (
    <aside className="cart-summary order-summary">
      <h2>Order summary</h2>

      <div className="order-items">
        {items.map((item) => (
          <div className="order-item" key={item.id}>
            <div>
              <strong>{item.name}</strong>
              <span>Qty {item.quantity}</span>
            </div>
            <span>{formatCurrency(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="summary-row">
        <span>Items</span>
        <span>{totals.totalItems}</span>
      </div>
      <div className="summary-row">
        <span>Subtotal</span>
        <span>{formatCurrency(totals.subtotal)}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span>{formatCurrency(totals.shippingFee)}</span>
      </div>
      <div className="summary-row summary-total">
        <span>Total</span>
        <span>{formatCurrency(totals.total)}</span>
      </div>
    </aside>
  )
}

export default OrderSummary
