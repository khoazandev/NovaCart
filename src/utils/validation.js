export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function getSafeRedirectPath(from) {
  const pathname = from?.pathname
  if (
    typeof pathname !== 'string' ||
    !pathname.startsWith('/') ||
    pathname.startsWith('//') ||
    pathname.includes('\\')
  ) {
    return '/'
  }

  const search = typeof from?.search === 'string' ? from.search : ''
  return `${pathname}${search}`
}

export function validateCheckoutForm(values) {
  const nextErrors = {}
  const trimmedEmail = values.email.trim()
  const trimmedPhone = values.phone.trim()
  const phoneDigits = trimmedPhone.replace(/\D/g, '')

  if (!values.fullName.trim()) {
    nextErrors.fullName = 'Full name is required.'
  }

  if (!trimmedEmail) {
    nextErrors.email = 'Email is required.'
  } else if (!emailPattern.test(trimmedEmail)) {
    nextErrors.email = 'Please enter a valid email address.'
  }

  if (!trimmedPhone) {
    nextErrors.phone = 'Phone number is required.'
  } else if (!/^[+\d\s().-]+$/.test(trimmedPhone) || phoneDigits.length < 8) {
    nextErrors.phone = 'Please enter a valid phone number (at least 8 digits).'
  }

  if (!values.address.trim()) {
    nextErrors.address = 'Address is required.'
  }

  if (!values.city.trim()) {
    nextErrors.city = 'City is required.'
  }

  return nextErrors
}
