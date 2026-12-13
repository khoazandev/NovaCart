import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'

function ProductCard({ product }) {
  const { items, addItem } = useCart()
  const cartItem = items.find((item) => String(item.id) === String(product.id))
  const isOutOfStock = product.stock <= 0
  const isMaxInCart = Boolean(cartItem && cartItem.quantity >= product.stock)

  return (
    <article className="product-card">
      <Link
        to={`/products/${product.id}`}
        className="product-card-image"
        aria-label={`View ${product.name}`}
      >
        <span>{product.imageLabel}</span>
      </Link>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.category}</span>
          <span>{Number(product.rating ?? 0).toFixed(1)} rating</span>
        </div>

        <h3>
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        <p className="product-card-description">{product.description}</p>

        <div className="product-card-footer">
          <strong>{formatCurrency(product.price)}</strong>
          <button
            type="button"
            className="button button-small"
            disabled={isOutOfStock || isMaxInCart}
            onClick={() => addItem(product)}
          >
            {isOutOfStock ? 'Out of stock' : isMaxInCart ? 'Max reached' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
