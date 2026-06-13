import { Link, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useProducts } from '../context/ProductContext.jsx'
import { formatCurrency } from '../utils/formatCurrency.js'

function ProductDetailPage() {
  const { productId } = useParams()
  const { addItem } = useCart()
  const { products } = useProducts()
  const product = products.find((item) => item.id === Number(productId))

  if (!product) {
    return (
      <section className="page-section">
        <div className="container narrow-container">
          <h1>Product not found</h1>
          <p>The product you are looking for does not exist.</p>
          <Link to="/products" className="button">
            Back to products
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="page-section">
      <div className="container detail-layout">
        <div className="detail-image">{product.imageLabel}</div>
        <div className="detail-content">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-price">{formatCurrency(product.price)}</p>
          <p>{product.description}</p>
          <div className="detail-meta">
            <span>{product.rating.toFixed(1)} rating</span>
            <span>{product.stock} items available</span>
          </div>
          <div className="detail-actions">
            <button
              type="button"
              className="button"
              onClick={() => addItem(product)}
            >
              Add to cart
            </button>
            <Link to="/products" className="button button-secondary">
              Back to catalog
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductDetailPage
