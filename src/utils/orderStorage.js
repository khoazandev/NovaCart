export function getLastOrderStorageKey(userId) {
  return userId != null && String(userId).trim()
    ? `novacart_last_order_${userId}`
    : 'novacart_last_order'
}

export function isValidOrder(order) {
  return Boolean(
    order &&
      typeof order === 'object' &&
      order.id &&
      order.customer &&
      typeof order.customer === 'object' &&
      typeof order.customer.fullName === 'string' &&
      order.totals &&
      typeof order.totals === 'object' &&
      Number.isFinite(order.totals.total),
  )
}
