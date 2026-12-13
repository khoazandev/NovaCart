import { useEffect, useMemo, useState } from 'react'
import ProductCard from '../components/product/ProductCard.jsx'
import ProductFilters from '../components/product/ProductFilters.jsx'
import { useProducts } from '../context/ProductContext.jsx'

function ProductsPage() {
  const { products } = useProducts()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [isLoading, setIsLoading] = useState(true)

  const categories = useMemo(() => {
    return [...new Set(products.map((product) => product.category))].sort()
  }, [products])

  const visibleProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    const filteredProducts = products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(normalizedSearch)
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory

      return matchesSearch && matchesCategory
    })

    if (sortBy === 'featured') {
      return filteredProducts
    }

    return [...filteredProducts].sort((firstProduct, secondProduct) => {
      if (sortBy === 'name-asc') {
        return firstProduct.name.localeCompare(secondProduct.name)
      }

      if (sortBy === 'price-asc') {
        return firstProduct.price - secondProduct.price
      }

      if (sortBy === 'price-desc') {
        return secondProduct.price - firstProduct.price
      }

      return 0
    })
  }, [products, searchTerm, selectedCategory, sortBy])

  function clearFilters() {
    setSearchTerm('')
    setSelectedCategory('all')
    setSortBy('featured')
  }

  useEffect(() => {
    const loadingTimer = window.setTimeout(() => {
      setIsLoading(false)
    }, 300)

    return () => window.clearTimeout(loadingTimer)
  }, [])

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Catalog</p>
          <h1>Products</h1>
          <p>Discover everyday essentials selected for simple, practical use.</p>
        </div>

        <ProductFilters
          categories={categories}
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          onSearchChange={setSearchTerm}
          onCategoryChange={setSelectedCategory}
          onSortChange={setSortBy}
          onClearFilters={clearFilters}
        />

        <div className="catalog-summary">
          <p>
            {isLoading
              ? 'Loading products...'
              : `Showing ${visibleProducts.length} ${
                  visibleProducts.length === 1 ? 'product' : 'products'
                }`}
          </p>
        </div>

        {isLoading ? (
          <div className="state-box" role="status" aria-live="polite">
            <h2>Loading products...</h2>
            <p>Please wait while the catalog is prepared.</p>
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="state-box">
            <h2>No products found</h2>
            <p>Try another keyword or clear the current filters.</p>
            <button type="button" className="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default ProductsPage
