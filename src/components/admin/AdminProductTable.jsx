import { formatCurrency } from '../../utils/formatCurrency.js'

function AdminProductTable({ products, onEdit, onDelete }) {
  return (
    <div className="admin-table-card">
      <div className="admin-table-header">
        <div>
          <p className="eyebrow">Inventory</p>
          <h2>Products</h2>
        </div>
        <span>{products.length} products</span>
      </div>

      {products.length === 0 ? (
        <div className="admin-empty-state">
          <h3>No products yet</h3>
          <p>Add a product with the form to rebuild the mock catalog.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                  </td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="text-button"
                        aria-label={`Edit ${product.name}`}
                        onClick={() => onEdit(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-button danger-text"
                        aria-label={`Delete ${product.name}`}
                        onClick={() => onDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminProductTable
