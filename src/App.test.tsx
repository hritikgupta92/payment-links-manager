import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { createPayment } from './domain/payment'
import type { PaymentInput, PaymentLink } from './domain/payment'

afterEach(() => vi.useRealTimers())

async function fillValidForm() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Amount (INR)'), '1250.25')
  await user.type(screen.getByLabelText('Description'), 'Assessment invoice')
  await user.type(screen.getByLabelText('Email address'), 'buyer@example.com')
  return user
}

describe('payment manager', () => {
  it('shows validation, focuses the first invalid field, and does not save', async () => {
    const save = vi.fn()
    render(<App initialLinks={[]} save={save} />)
    await userEvent.click(screen.getByRole('button', { name: 'Create payment link' }))
    expect(screen.getByLabelText('Amount (INR)')).toHaveFocus()
    expect(screen.getByLabelText('Amount (INR)')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter a description of 1–100 characters.')).toBeVisible()
    expect(save).not.toHaveBeenCalled()
  })
  it('creates a record, resets the form and filter, and shows empty filtered state', async () => {
    render(<App initialLinks={[]} />)
    expect(screen.getByText('No payment links yet')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: /^Paid/ }))
    const user = await fillValidForm()
    await user.click(screen.getByRole('button', { name: 'Create payment link' }))
    expect(await screen.findByText('Payment link created successfully.')).toBeVisible()
    expect(screen.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true')
    const list = screen.getByRole('list', { name: 'Payment links' })
    expect(within(list).getByText('Assessment invoice')).toBeVisible()
    expect(within(list).getByText('₹1,250.25')).toBeVisible()
    expect(screen.getByLabelText('Description')).toHaveValue('')
    await user.click(screen.getByRole('button', { name: /^Paid/ }))
    expect(screen.getByText('No paid links yet')).toBeVisible()
  })
  it('retains values on save failure and permits a successful retry', async () => {
    const save = vi.fn<(input: PaymentInput) => Promise<PaymentLink>>().mockRejectedValueOnce(new Error('Storage unavailable')).mockImplementationOnce(async input => createPayment(input))
    render(<App initialLinks={[]} save={save} />)
    const user = await fillValidForm()
    await user.click(screen.getByRole('button', { name: 'Create payment link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Please try again')
    expect(screen.getByLabelText('Description')).toHaveValue('Assessment invoice')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create payment link' }))
    expect(await screen.findByText('Payment link created successfully.')).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(save).toHaveBeenCalledTimes(2)
  })
  it('prevents duplicate submissions while a save is pending', async () => {
    let finish: ((link: PaymentLink) => void) | undefined
    const save = vi.fn(() => new Promise<PaymentLink>(resolve => { finish = resolve }))
    render(<App initialLinks={[]} save={save} />)
    const user = await fillValidForm()
    await user.dblClick(screen.getByRole('button', { name: 'Create payment link' }))
    expect(save).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled()
    const result = createPayment({ amount: '1', description: 'Saved', email: 'buyer@example.com', phone: '', expiry: '' })
    await act(async () => finish?.(result))
    await waitFor(() => expect(screen.getByText('Saved')).toBeVisible())
  })
  it('refreshes statuses without a page reload', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'))
    const link = createPayment({ amount: '1', description: 'Expiring', email: 'buyer@example.com', phone: '', expiry: '2026-01-01T12:00:01Z' })
    render(<App initialLinks={[link]} />)
    const list = screen.getByRole('list')
    expect(within(list).getByText('Active')).toBeVisible()
    act(() => vi.advanceTimersByTime(1000))
    expect(within(list).getByText('Expired')).toBeVisible()
  })
})
