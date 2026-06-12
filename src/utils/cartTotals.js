export function calculateCartTotals(items) {
  const subtotal = items.reduce((total, item) => {
    return total + item.price * item.quantity
  }, 0)
  const totalItems = items.reduce((total, item) => total + item.quantity, 0)
  const shippingFee = calculateShippingFee(subtotal)

  return {
    subtotal,
    totalItems,
    shippingFee,
    total: subtotal + shippingFee,
  }
}

export function calculateShippingFee(subtotal) {
  return subtotal > 0 ? 5 : 0
}
