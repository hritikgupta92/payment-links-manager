import { useRef, useState } from 'react'
import type { FormEvent, InputHTMLAttributes } from 'react'
import { emptyInput, validatePayment } from '../domain/payment'
import type { Errors, PaymentInput } from '../domain/payment'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  name: keyof PaymentInput
  error?: string
  hint?: string
}
function Field({ label, name, error, hint, ...props }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        {...props}
      />
      {error ? <p className="field-error" id={`${name}-error`}>{error}</p>
        : hint ? <p className="hint" id={`${name}-hint`}>{hint}</p> : null}
    </div>
  )
}
export function PaymentForm({ onCreate }: { onCreate: (input: PaymentInput) => Promise<void> }) {
  const [input, setInput] = useState<PaymentInput>({ ...emptyInput })
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)
  function update(name: keyof PaymentInput, value: string) {
    setInput(previous => ({ ...previous, [name]: value }))
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const nextErrors = validatePayment(input)
    setErrors(nextErrors)
    setFailure('')
    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstError}"]`)?.focus()
      return
    }
    submitting.current = true
    setBusy(true)
    try {
      await onCreate(input)
      setInput({ ...emptyInput })
    } catch {
      setFailure('We couldn’t create your payment link. Your details are saved here. Please try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }
  return <form ref={formRef} onSubmit={submit} noValidate aria-busy={busy}>
    <fieldset disabled={busy}>
      <Field label="Amount (INR)" name="amount" required inputMode="decimal" placeholder="0.00" value={input.amount} onChange={event => update('amount', event.target.value)} error={errors.amount} hint="Up to ₹5,00,000 · Maximum 2 decimal places" />
      <Field label="Description" name="description" required placeholder="What is this payment for?" value={input.description} onChange={event => update('description', event.target.value)} error={errors.description} hint={`${input.description.length}/100 characters`} />
      <div className="field-divider"><h3>Customer details</h3><p>Provide at least an email or phone number.</p></div>
      <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="customer@example.com" value={input.email} onChange={event => update('email', event.target.value)} error={errors.email} />
      <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="+919876543210" value={input.phone} onChange={event => update('phone', event.target.value)} error={errors.phone} hint="10–15 digits, optional + prefix; no spaces." />
      <Field label="Expiry (optional)" name="expiry" type="datetime-local" value={input.expiry} onChange={event => update('expiry', event.target.value)} error={errors.expiry} hint="Your local time. Leave blank for no expiry." />
      {failure && <p className="failure" role="alert">{failure}</p>}
      <button className="primary-button" type="submit">{busy ? 'Creating…' : 'Create payment link'}<span aria-hidden="true">↗</span></button>
    </fieldset>
  </form>
}
