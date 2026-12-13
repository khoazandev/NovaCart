import { useMemo, useState } from 'react'
import AdminProductForm from '../components/admin/AdminProductForm.jsx'
import AdminProductTable from '../components/admin/AdminProductTable.jsx'
import { useProducts } from '../context/ProductContext.jsx'
import { formatCurrency } from '../utils/formatCurrency.js'

function AdminPage() {
  const { products, addProduct, updateProduct, deleteProduct, resetProducts } =
    useProducts()
  const [editingProduct, setEditingProduct] = useState(null)
  const adminStats = useMemo(() => {
    const categories = new Set(products.map((product) => product.category))
    const totalStock = products.reduce((total, product) => total + product.stock, 0)
    const inventoryValue = products.reduce((total, product) => {
      return total + product.price * product.stock
    }, 0)

    return {
      categoryCount: categories.size,
      totalStock,
      inventoryValue,
    }
  }, [products])

  function handleSubmit(product) {
    if (editingProduct) {
      updateProduct(product)
      setEditingProduct(null)
      return
    }

    addProduct(product)
  }

  function handleDelete(productId) {
    const shouldDelete = window.confirm(
      'Delete this product from the mock catalog?',
    )

    if (!shouldDelete) {
      return
    }

    if (editingProduct?.id === productId) {
      setEditingProduct(null)
    }

    deleteProduct(productId)
  }

  function handleResetProducts() {
    const shouldReset = window.confirm(
      'Reset the mock catalog to the default products?',
    )

    if (!shouldReset) {
      return
    }

    setEditingProduct(null)
    resetProducts()
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header admin-page-header">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>Product management</h1>
            <p>Add, edit, and delete mock products stored in localStorage.</p>
          </div>
          <button
            type="button"
            className="button button-secondary"
            onClick={handleResetProducts}
          >
            Reset products
          </button>
        </div>

        <div className="admin-stats">
          <div className="admin-stat">
            <span>Total products</span>
            <strong>{products.length}</strong>
          </div>
          <div className="admin-stat">
            <span>Categories</span>
            <strong>{adminStats.categoryCount}</strong>
          </div>
          <div className="admin-stat">
            <span>Total stock</span>
            <strong>{adminStats.totalStock}</strong>
          </div>
          <div className="admin-stat">
            <span>Inventory value</span>
            <strong>{formatCurrency(adminStats.inventoryValue)}</strong>
          </div>
        </div>

        <div className="admin-layout">
          <AdminProductForm
            key={editingProduct ? `edit-${editingProduct.id}` : 'new'}
            editingProduct={editingProduct}
            onSubmit={handleSubmit}
            onCancelEdit={() => setEditingProduct(null)}
          />
          <AdminProductTable
            products={products}
            onEdit={setEditingProduct}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </section>
  )
}

export default AdminPage
