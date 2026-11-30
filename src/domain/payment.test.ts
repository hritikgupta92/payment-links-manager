import { describe, expect, it } from 'vitest'
import { createPayment, filterLinks, getStatus, validatePayment } from './payment'
import type { PaymentInput, PaymentLink } from './payment'

const now = Date.parse('2026-01-01T12:00:00Z')
const valid: PaymentInput = { amount: '100.50', description: 'Consultation', email: 'buyer@example.com', phone: '', expiry: '' }
const record: PaymentLink = { id: 'one', amountPaise: 10050, description: 'Consultation', email: 'buyer@example.com', phone: '', expiresAt: null, createdAt: new Date(now).toISOString(), paidAt: null }

describe('validation', () => {
  it.each(['0.01', '1', '1.2', '499999.99', '500000', '500000.00'])('accepts amount %s', amount => {
    expect(validatePayment({ ...valid, amount }, now)).toEqual({})
  })
  it.each(['', ' ', '0', '0.00', '-1', '500000.01', '1.001', '1e3', 'NaN', 'Infinity', 'abc', '1,000', '.50', '12.'])('rejects amount %s', amount => {
    expect(validatePayment({ ...valid, amount }, now).amount).toBeDefined()
  })
  it('requires a nonblank description and enforces 100 characters', () => {
    expect(validatePayment({ ...valid, description: ' ' }, now).description).toBeDefined()
    expect(validatePayment({ ...valid, description: 'a'.repeat(100) }, now)).toEqual({})
    expect(validatePayment({ ...valid, description: 'a'.repeat(101) }, now).description).toBeDefined()
  })
  it('requires at least one contact and accepts phone-only', () => {
    expect(validatePayment({ ...valid, email: ' ', phone: '' }, now)).toHaveProperty('email')
    expect(validatePayment({ ...valid, email: '', phone: '+919876543210' }, now)).toEqual({})
  })
  it.each(['buyer', 'buyer@', '@example.com', 'buyer@example', 'buyer @example.com', 'buyer@example..com'])('rejects invalid email %s even with valid phone', email => {
    expect(validatePayment({ ...valid, email, phone: '9876543210' }, now).email).toBeDefined()
  })
  it.each(['123', '1234567890123456', '0123456789', '98765abcde', '+91 9876543210', '++919876543210'])('rejects invalid phone %s even with valid email', phone => {
    expect(validatePayment({ ...valid, phone }, now).phone).toBeDefined()
  })
  it.each(['9876543210', '+123456789012345'])('accepts phone boundary %s', phone => {
    expect(validatePayment({ ...valid, phone }, now)).toEqual({})
  })
  it('allows no expiry, rejects invalid/past/exact-now, accepts future', () => {
    expect(validatePayment(valid, now)).toEqual({})
    for (const expiry of ['invalid', '2025-12-01T12:00:00Z', '2026-01-01T12:00:00Z']) {
      expect(validatePayment({ ...valid, expiry }, now).expiry).toBeDefined()
    }
    expect(validatePayment({ ...valid, expiry: '2026-01-01T12:00:01Z' }, now)).toEqual({})
  })
})

describe('creation and status', () => {
  it('stores integer paise, trimmed text, UTC expiry, and creates Active', () => {
    const link = createPayment({ ...valid, amount: '1.15', description: ' Consultation ', expiry: '2026-01-02T15:30:00+05:30' }, now)
    expect(link.amountPaise).toBe(115)
    expect(link.description).toBe('Consultation')
    expect(link.expiresAt).toBe('2026-01-02T10:00:00.000Z')
    expect(link.createdAt).toBe('2026-01-01T12:00:00.000Z')
    expect(getStatus(link, now)).toBe('Active')
  })
  it('rejects invalid input at the save boundary', () => {
    expect(() => createPayment({ ...valid, amount: '-1' }, now)).toThrow()
  })
  it('interprets datetime-local in the runtime local timezone', () => {
    const expiry = '2026-01-02T15:30'
    expect(createPayment({ ...valid, expiry }, now).expiresAt).toBe(new Date(2026, 0, 2, 15, 30).toISOString())
  })
  it('expires at the exact boundary while Paid takes precedence', () => {
    const link = { ...record, expiresAt: new Date(now).toISOString() }
    expect(getStatus(link, now - 1)).toBe('Active')
    expect(getStatus(link, now)).toBe('Expired')
    expect(getStatus({ ...link, paidAt: new Date(now - 1000).toISOString() }, now)).toBe('Paid')
    expect(getStatus(record, now)).toBe('Active')
  })
  it('filters all statuses, sorts newest first, and does not mutate input', () => {
    const paid = { ...record, id: 'paid', createdAt: new Date(now - 1000).toISOString(), paidAt: new Date(now).toISOString() }
    const expired = { ...record, id: 'expired', expiresAt: new Date(now).toISOString(), createdAt: new Date(now + 1000).toISOString() }
    const links = [paid, record, expired]
    expect(filterLinks(links, 'All', now).map(link => link.id)).toEqual(['expired', 'one', 'paid'])
    expect(filterLinks(links, 'Active', now)).toEqual([record])
    expect(filterLinks(links, 'Paid', now)).toEqual([paid])
    expect(filterLinks(links, 'Expired', now)).toEqual([expired])
    expect(links).toEqual([paid, record, expired])
    expect(filterLinks([], 'All', now)).toEqual([])
  })
})
