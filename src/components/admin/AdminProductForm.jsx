import { useState } from 'react'

const emptyProductForm = {
  name: '',
  category: '',
  price: '',
  stock: '',
  imageLabel: '',
  description: '',
}

function getFormValues(product) {
  if (!product) {
    return emptyProductForm
  }

  return {
    name: product.name,
    category: product.category,
    price: String(product.price),
    stock: String(product.stock),
    imageLabel: product.imageLabel,
    description: product.description,
  }
}

function AdminProductForm({ editingProduct, onSubmit, onCancelEdit }) {
  const [formValues, setFormValues] = useState(() =>
    getFormValues(editingProduct),
  )
  const [error, setError] = useState('')
  const isEditing = Boolean(editingProduct)

  function handleChange(event) {
    const { name, value } = event.target

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }))

    if (error) {
      setError('')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const rawPrice = formValues.price.trim()
    const rawStock = formValues.stock.trim()

    if (
      !formValues.name.trim() ||
      !formValues.category.trim() ||
      !formValues.imageLabel.trim() ||
      !formValues.description.trim() ||
      !rawPrice ||
      !rawStock
    ) {
      setError('Please fill in all product fields.')
      return
    }

    const price = Number(rawPrice)
    const stock = Number(rawStock)

    if (!Number.isFinite(price) || price <= 0) {
      setError('Price must be greater than 0.')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError('Stock must be a whole number from 0 or above.')
      return
    }

    onSubmit({
      id: editingProduct?.id ?? crypto.randomUUID(),
      name: formValues.name.trim(),
      category: formValues.category.trim(),
      price,
      imageLabel: formValues.imageLabel.trim(),
      description: formValues.description.trim(),
      stock,
      rating: editingProduct?.rating ?? 4.5,
    })

    if (!isEditing) {
      setFormValues(emptyProductForm)
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      <div className="admin-form-header">
        <div>
          <p className="eyebrow">Product form</p>
          <h2>{isEditing ? 'Edit product' : 'Add product'}</h2>
        </div>
        {isEditing && (
          <button type="button" className="text-button" onClick={onCancelEdit}>
            Cancel edit
          </button>
        )}
      </div>

      <div className="admin-form-grid">
        <div className="field-group">
          <label htmlFor="admin-name">Name</label>
          <input
            id="admin-name"
            name="name"
            type="text"
            value={formValues.name}
            onChange={handleChange}
            placeholder="Product name"
          />
        </div>

        <div className="field-group">
          <label htmlFor="admin-category">Category</label>
          <input
            id="admin-category"
            name="category"
            type="text"
            value={formValues.category}
            onChange={handleChange}
            placeholder="Electronics"
          />
        </div>

        <div className="field-group">
          <label htmlFor="admin-price">Price</label>
          <input
            id="admin-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formValues.price}
            onChange={handleChange}
            placeholder="99.99"
          />
        </div>

        <div className="field-group">
          <label htmlFor="admin-stock">Stock</label>
          <input
            id="admin-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={formValues.stock}
            onChange={handleChange}
            placeholder="12"
          />
        </div>

        <div className="field-group">
          <label htmlFor="admin-image-label">Image label</label>
          <input
            id="admin-image-label"
            name="imageLabel"
            type="text"
            value={formValues.imageLabel}
            onChange={handleChange}
            placeholder="Bag"
          />
        </div>

        <div className="field-group admin-description-field">
          <label htmlFor="admin-description">Description</label>
          <textarea
            id="admin-description"
            name="description"
            value={formValues.description}
            onChange={handleChange}
            placeholder="Describe the product clearly."
            rows="4"
          />
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="button admin-submit">
        {isEditing ? 'Save product' : 'Add product'}
      </button>
    </form>
  )
}

export default AdminProductForm
