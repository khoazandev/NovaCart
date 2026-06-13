import { Link } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard.jsx'
import { useProducts } from '../context/ProductContext.jsx'

function HomePage() {
  const { products } = useProducts()
  const featuredProducts = products.slice(0, 3)

  return (
    <section className="page-section">
      <div className="container">
        <div className="hero">
          <div className="hero-content">
            <p className="eyebrow">Modern essentials</p>
            <h1>Shop clean, useful products for everyday life.</h1>
            <p className="hero-description">
              Curated essentials for work, home, travel, and simple daily
              routines.
            </p>
            <Link to="/products" className="button">
              Browse products
            </Link>
          </div>
        </div>

        <div className="section-heading">
          <p className="eyebrow">Featured</p>
          <h2>Popular products</h2>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomePage
