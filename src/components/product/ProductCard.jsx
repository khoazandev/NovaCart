import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'

function ProductCard({ product }) {
  const { addItem } = useCart()

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-image">
        <span>{product.imageLabel}</span>
      </Link>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.category}</span>
          <span>{product.rating.toFixed(1)} rating</span>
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
            onClick={() => addItem(product)}
          >
            Add
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
