import { describe, expect, it } from 'vitest'
import { getLastOrderStorageKey, isValidOrder } from '../orderStorage.js'
import {
  createPasswordRecord,
  hashPassword,
  verifyPassword,
} from '../password.js'
import {
  emailPattern,
  getSafeRedirectPath,
  validateCheckoutForm,
} from '../validation.js'

describe('validation utils', () => {
  it('validates email pattern', () => {
    expect(emailPattern.test('user@example.com')).toBe(true)
    expect(emailPattern.test('not-an-email')).toBe(false)
    expect(emailPattern.test('user@domain')).toBe(false)
  })

  it('sanitizes redirect paths and blocks open redirects', () => {
    expect(getSafeRedirectPath({ pathname: '/checkout', search: '?step=2' })).toBe(
      '/checkout?step=2',
    )
    expect(getSafeRedirectPath({ pathname: '//evil.com' })).toBe('/')
    expect(getSafeRedirectPath({ pathname: 'https://evil.com' })).toBe('/')
    expect(getSafeRedirectPath({ pathname: '/\\evil' })).toBe('/')
    expect(getSafeRedirectPath(null)).toBe('/')
  })

  it('validates checkout form fields', () => {
    const valid = validateCheckoutForm({
      fullName: 'Nguyen Van A',
      email: '  user@example.com  ',
      phone: '+84 912-345-678',
      address: '123 Nguyen Trai',
      city: 'Ho Chi Minh City',
    })
    expect(valid).toEqual({})

    const invalid = validateCheckoutForm({
      fullName: '   ',
      email: 'bad-email',
      phone: 'abcdefgh',
      address: '',
      city: '',
    })
    expect(invalid.fullName).toBeTruthy()
    expect(invalid.email).toBeTruthy()
    expect(invalid.phone).toBeTruthy()
    expect(invalid.address).toBeTruthy()
    expect(invalid.city).toBeTruthy()

    const shortPhone = validateCheckoutForm({
      fullName: 'A',
      email: 'a@b.co',
      phone: '1234567',
      address: '1 St',
      city: 'HN',
    })
    expect(shortPhone.phone).toBeTruthy()
  })
})

describe('password hashing (Web Crypto SHA-256 + salt)', () => {
  it('hashes with unique random salt and verifies passwords', async () => {
    const first = await createPasswordRecord('secret123')
    const second = await createPasswordRecord('secret123')

    expect(first.passwordSalt).not.toBe(second.passwordSalt)
    expect(first.passwordHash).not.toBe(second.passwordHash)
    expect(first.passwordHash).toHaveLength(64)

    expect(
      await verifyPassword('secret123', first.passwordSalt, first.passwordHash),
    ).toBe(true)
    expect(
      await verifyPassword('wrongpass', first.passwordSalt, first.passwordHash),
    ).toBe(false)
  })

  it('matches seeded demo admin hash', async () => {
    const hash = await hashPassword('admin123', 'novacart-demo-admin-salt-v1')
    expect(hash).toBe(
      'a0f6f2d4dbbce3006df0045723ac3df52c613d6dfe00c13ce90595764bcdb6a8',
    )
  })
})

describe('orderStorage helpers', () => {
  it('builds per-user storage keys and validates order objects', () => {
    expect(getLastOrderStorageKey('user-1')).toBe('novacart_last_order_user-1')
    expect(getLastOrderStorageKey(null)).toBe('novacart_last_order')

    expect(
      isValidOrder({
        id: 'NC-1',
        customer: { fullName: 'Alice' },
        totals: { total: 25 },
      }),
    ).toBe(true)
    expect(isValidOrder({ id: 'NC-1' })).toBe(false)
  })
})
