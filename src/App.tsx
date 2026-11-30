import { useEffect, useState } from 'react'
import { PaymentForm } from './components/PaymentForm'
import { PaymentList } from './components/PaymentList'
import { mockLinks, savePayment } from './data/mock'
import { filterLinks } from './domain/payment'
import type { Filter, PaymentInput, PaymentLink } from './domain/payment'

interface AppProps {
  initialLinks?: PaymentLink[]
  save?: (input: PaymentInput) => Promise<PaymentLink>
}

export default function App({ initialLinks, save = savePayment }: AppProps) {
  const [links, setLinks] = useState(() => initialLinks ?? mockLinks())
  const [filter, setFilter] = useState<Filter>('All')
  const [now, setNow] = useState(Date.now)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  async function handleCreate(input: PaymentInput) {
    setNotice('')
    const link = await save(input)
    setLinks(previous => [link, ...previous])
    setFilter('All')
    setNow(Date.now())
    setNotice('Payment link created successfully.')
  }
  return (
    <>
      <header className="topbar">
        <a href="#main" className="brand">
          <span className="brand-mark" aria-hidden="true">↗</span>
          payment<span className="brand-light">desk</span>
        </a>
        <span className="workspace">Merchant workspace</span>
        <span className="demo-label">Demo mode</span>
      </header>
      <main id="main">
        <div className="page-heading">
          <p className="eyebrow">PAYMENTS / PAYMENT LINKS</p>
          <h1>Payments, made simple.</h1>
          <p>Create and manage payment requests in one place.</p>
        </div>
        <div className="dashboard">
          <section className="panel form-panel" aria-labelledby="create-title">
            <div className="panel-heading">
              <span className="section-icon" aria-hidden="true">＋</span>
              <div>
                <h2 id="create-title">Create payment link</h2>
                <p>A few details. One simple request.</p>
              </div>
            </div>
            <PaymentForm onCreate={handleCreate} />
          </section>
          <section className="panel list-panel" aria-labelledby="links-title">
            <div className="list-heading">
              <div>
                <h2 id="links-title">Your payment links <span className="count">{links.length}</span></h2>
                <p>Track every request, from sent to settled.</p>
              </div>
              <span className="sort-label">Newest first</span>
            </div>
            <div className="filters" role="group" aria-label="Filter payment links">
              {(['All', 'Active', 'Paid', 'Expired'] as const).map(value => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => { setFilter(value); setNow(Date.now()) }}
                >
                  {value}<span>{filterLinks(links, value, now).length}</span>
                </button>
              ))}
            </div>
            <p className="notice" role="status">{notice}</p>
            <PaymentList links={filterLinks(links, filter, now)} now={now} filter={filter} />
          </section>
        </div>
        <footer>Demo workspace · Sample records only. Changes reset when you refresh.</footer>
      </main>
    </>
  )
}
