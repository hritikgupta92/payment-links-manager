export type Status = 'Active' | 'Paid' | 'Expired'
export type Filter = 'All' | Status
export interface PaymentLink {
  id: string
  amountPaise: number
  description: string
  email: string
  phone: string
  expiresAt: string | null
  createdAt: string
  paidAt: string | null
}
export interface PaymentInput {
  amount: string
  description: string
  email: string
  phone: string
  expiry: string
}
export type Errors = Partial<Record<keyof PaymentInput, string>>
export const emptyInput: PaymentInput = { amount: '', description: '', email: '', phone: '', expiry: '' }

export function validatePayment(input: PaymentInput, now = Date.now()): Errors {
  const errors: Errors = {}
  const amount = input.amount.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0 || Number(amount) > 500000) {
    errors.amount = 'Enter an amount from ₹0.01 to ₹5,00,000 with up to two decimal places.'
  }
  if (!input.description.trim() || input.description.trim().length > 100) {
    errors.description = 'Enter a description of 1–100 characters.'
  }
  const email = input.email.trim()
  const phone = input.phone.trim()
  if (!email && !phone) {
    errors.email = 'Enter an email or phone number.'
    errors.phone = 'Enter an email or phone number.'
  }
  if (email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) errors.email = 'Enter a valid email address.'
  if (phone && !/^\+?[1-9]\d{9,14}$/.test(phone)) errors.phone = 'Use 10–15 digits, optionally starting with +.'
  if (input.expiry && (!Number.isFinite(new Date(input.expiry).getTime()) || new Date(input.expiry).getTime() <= now)) {
    errors.expiry = 'Choose an expiry in the future.'
  }
  return errors
}

export function getStatus(link: PaymentLink, now = Date.now()): Status {
  if (link.paidAt) return 'Paid'
  if (link.expiresAt && new Date(link.expiresAt).getTime() <= now) return 'Expired'
  return 'Active'
}

export function filterLinks(links: PaymentLink[], filter: Filter, now = Date.now()): PaymentLink[] {
  return links.filter(link => filter === 'All' || getStatus(link, now) === filter)
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
}

export function createPayment(input: PaymentInput, now = Date.now()): PaymentLink {
  if (Object.keys(validatePayment(input, now)).length) throw new Error('Review the form and try again.')
  return {
    id: crypto.randomUUID(),
    amountPaise: Math.round(Number(input.amount.trim()) * 100),
    description: input.description.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    expiresAt: input.expiry ? new Date(input.expiry).toISOString() : null,
    createdAt: new Date(now).toISOString(),
    paidAt: null,
  }
}

export const formatAmount = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100)
