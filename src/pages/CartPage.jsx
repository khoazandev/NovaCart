import { Link } from 'react-router-dom'
import CartItem from '../components/cart/CartItem.jsx'
import CartSummary from '../components/cart/CartSummary.jsx'
import { useCart } from '../context/CartContext.jsx'

function CartPage() {
  const {
    items,
    subtotal,
    shippingFee,
    total,
    totalItems,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCart()

  if (items.length === 0) {
    return (
      <section className="page-section">
        <div className="container narrow-container">
          <div className="state-box">
            <p className="eyebrow">Shopping cart</p>
            <h1>Your cart is empty</h1>
            <p>Browse products and add items before moving to checkout.</p>
            <Link to="/products" className="button">
              Browse products
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Shopping cart</p>
          <h1>Your cart</h1>
          <p>Review your selected products before checkout.</p>
        </div>

        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onIncrease={increaseQuantity}
                onDecrease={decreaseQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <CartSummary
            subtotal={subtotal}
            shippingFee={shippingFee}
            total={total}
            totalItems={totalItems}
            onClearCart={clearCart}
          />
        </div>
      </div>
    </section>
  )
}

export default CartPage
