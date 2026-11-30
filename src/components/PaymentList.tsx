import { formatAmount, getStatus } from '../domain/payment'
import type { Filter, PaymentLink } from '../domain/payment'

export function PaymentList({ links, now, filter }: { links: PaymentLink[], now: number, filter: Filter }) {
  if (!links.length) {
    return (
      <div className="empty">
        <span aria-hidden="true">↗</span>
        <h3>No {filter === 'All' ? 'payment' : filter.toLowerCase()} links yet</h3>
        <p>{filter === 'All' ? 'Create your first payment link using the form.' : 'Payment links with this status will appear here.'}</p>
      </div>
    )
  }
  return (
    <ul className="payment-list" aria-label="Payment links">
      {links.map(link => {
        const status = getStatus(link, now)
        return (
          <li key={link.id} className="payment-card">
            <div className="payment-top">
              <h3>{link.description}</h3>
              <span className={`badge ${status.toLowerCase()}`}>
                <span aria-hidden="true">●</span> {status}
              </span>
            </div>
            <p className="amount">{formatAmount(link.amountPaise)}</p>
            <div className="payment-bottom">
              <div className="customer">
                <span className="detail-label">CUSTOMER</span>
                {link.email && <span>{link.email}</span>}
                {link.phone && <span>{link.phone}</span>}
              </div>
              <div className="created">
                <span className="detail-label">CREATED</span>
                <time dateTime={link.createdAt}>
                  {new Date(link.createdAt).toLocaleString(undefined, {
                    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </time>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
