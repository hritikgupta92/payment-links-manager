import type { PaymentInput, PaymentLink } from '../domain/payment'
import { createPayment } from '../domain/payment'

export function mockLinks(now = Date.now()): PaymentLink[] {
  return [
    { id: 'demo-1', amountPaise: 125000, description: 'Brand consultation', email: 'ananya@example.com', phone: '', createdAt: new Date(now - 3600000).toISOString(), expiresAt: null, paidAt: null },
    { id: 'demo-2', amountPaise: 480000, description: 'Website design · advance', email: 'arjun@example.com', phone: '+919876543210', createdAt: new Date(now - 86400000).toISOString(), expiresAt: new Date(now - 3600000).toISOString(), paidAt: new Date(now - 7200000).toISOString() },
    { id: 'demo-3', amountPaise: 75000, description: 'Workshop registration', email: '', phone: '+919876543211', createdAt: new Date(now - 172800000).toISOString(), expiresAt: new Date(now - 86400000).toISOString(), paidAt: null },
  ]
}

export async function savePayment(input: PaymentInput): Promise<PaymentLink> {
  return createPayment(input)
}
