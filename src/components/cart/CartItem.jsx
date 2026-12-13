import { formatCurrency } from '../../utils/formatCurrency.js'

function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const isMaxQuantity = item.quantity >= item.stock

  return (
    <article className="cart-item">
      <div className="cart-item-image">{item.imageLabel}</div>

      <div className="cart-item-content">
        <div>
          <p className="preview-category">{item.category}</p>
          <h3>{item.name}</h3>
          <p className="cart-item-price">{formatCurrency(item.price)}</p>
        </div>

        <div className="cart-item-actions">
          <div
            className="quantity-control"
            role="group"
            aria-label={`${item.name} quantity`}
          >
            <button
              type="button"
              onClick={() => onDecrease(item.id)}
              aria-label={`Decrease ${item.name} quantity`}
            >
              -
            </button>
            <span>{item.quantity}</span>
            <button
              type="button"
              onClick={() => onIncrease(item.id)}
              disabled={isMaxQuantity}
              aria-label={`Increase ${item.name} quantity`}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="text-button"
            aria-label={`Remove ${item.name} from cart`}
            onClick={() => onRemove(item.id)}
          >
            Remove
          </button>
        </div>

        {isMaxQuantity && (
          <p className="cart-item-note">Maximum stock reached for this item.</p>
        )}
      </div>

      <strong className="cart-item-total">
        {formatCurrency(item.price * item.quantity)}
      </strong>
    </article>
  )
}

export default CartItem
