function ProductFilters({
  categories,
  searchTerm,
  selectedCategory,
  sortBy,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onClearFilters,
}) {
  return (
    <div className="product-toolbar">
      <div className="field-group search-field">
        <label htmlFor="product-search">Search</label>
        <input
          id="product-search"
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by product name..."
        />
      </div>

      <div className="field-group">
        <label htmlFor="category-filter">Category</label>
        <select
          id="category-filter"
          value={selectedCategory}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group">
        <label htmlFor="product-sort">Sort by</label>
        <select
          id="product-sort"
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value)}
        >
          <option value="featured">Featured</option>
          <option value="name-asc">Name A-Z</option>
          <option value="price-asc">Price: Low to high</option>
          <option value="price-desc">Price: High to low</option>
        </select>
      </div>

      <button type="button" className="button button-secondary" onClick={onClearFilters}>
        Clear
      </button>
    </div>
  )
}

export default ProductFilters
