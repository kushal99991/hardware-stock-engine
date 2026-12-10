import { useState } from 'react'
import { ShoppingCart, PauseCircle, PlayCircle, Trash2, Plus, Minus, Search } from 'lucide-react'
import { CATEGORIES } from '../data/sampleCatalog'
import { computeTotals } from '../storage/localStore'
import type { CartLine, HeldCart, Product } from '../types/warehouse'

interface CashierScreenProps {
  products: Product[]
  heldCarts: HeldCart[]
  onCheckout: (lines: CartLine[], discountPercent: number, surchargeRupees: number) => string | null
  onHoldCart: (label: string, lines: CartLine[], discountPercent: number, surchargeRupees: number) => void
  onDeleteHeldCart: (id: string) => void
}

export default function CashierScreen({
  products,
  heldCarts,
  onCheckout,
  onHoldCart,
  onDeleteHeldCart,
}: CashierScreenProps) {
  const [category, setCategory] = useState<string>('All')
  const [search, setSearch] = useState('')
  const [lines, setLines] = useState<CartLine[]>([])
  const [discountPercent, setDiscountPercent] = useState(0)
  const [surchargeRupees, setSurchargeRupees] = useState(0)
  const [holdLabel, setHoldLabel] = useState('')
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const filteredProducts = products.filter((p) => {
    const matchCat = category === 'All' || p.category === category
    const q = search.trim().toLowerCase()
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  const addToCart = (product: Product) => {
    setFeedback(null)
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === product.id)
      if (existing) {
        if (existing.qty >= product.stock) return prev
        return prev.map((l) => (l.productId === product.id ? { ...l, qty: l.qty + 1 } : l))
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unitPrice: product.priceRupees,
          qty: 1,
        },
      ]
    })
  }

  const updateQty = (productId: string, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.productId === productId ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    )
  }

  const totals = computeTotals(lines, discountPercent, surchargeRupees)

  const handleCheckout = () => {
    const err = onCheckout(lines, discountPercent, surchargeRupees)
    if (err) {
      setFeedback({ kind: 'err', text: err })
      return
    }
    setLines([])
    setDiscountPercent(0)
    setSurchargeRupees(0)
    setFeedback({ kind: 'ok', text: `Checkout completed for ₹${totals.total.toFixed(2)}` })
  }

  const handleHold = () => {
    if (lines.length === 0) return
    onHoldCart(holdLabel, lines, discountPercent, surchargeRupees)
    setLines([])
    setHoldLabel('')
    setDiscountPercent(0)
    setSurchargeRupees(0)
    setFeedback({ kind: 'ok', text: 'Cart placed on Hold.' })
  }

  const handleResume = (held: HeldCart) => {
    setLines(held.lines.map((l) => ({ ...l })))
    setDiscountPercent(held.discountPercent)
    setSurchargeRupees(held.surchargeRupees)
    onDeleteHeldCart(held.id)
    setFeedback({ kind: 'ok', text: `Resumed "${held.label}"` })
  }

  return (
    <div className="cashier-grid">
      {/* Left: Catalog */}
      <section className="panel">
        <div className="panel-head">
          <h2>Cashier Register — Hardware Catalog</h2>
          <div className="row">
            <Search size={15} color="#64748b" />
            <input
              className="input"
              placeholder="Search SKU or item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.map((p) => {
            const outOfStock = p.stock <= 0
            return (
              <div key={p.id} className="product-card">
                <div className="product-name">{p.name}</div>
                <div className="product-meta">
                  {p.sku} • {p.category}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <strong>₹{p.priceRupees.toFixed(2)}</strong>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: outOfStock ? 'var(--bad)' : p.stock <= p.lowStockThreshold ? 'var(--warn)' : 'var(--ok)',
                    }}
                  >
                    {p.stock} {p.unitLabel} left
                  </span>
                </div>
                <button
                  type="button"
                  className="btn primary"
                  disabled={outOfStock}
                  onClick={() => addToCart(p)}
                  style={{ marginTop: 6 }}
                >
                  <Plus size={14} /> {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Right: Cart + Hold/Resume */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <section className="panel">
          <div className="panel-head">
            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <ShoppingCart size={18} /> Current Cart ({lines.length})
            </h2>
            {lines.length > 0 && (
              <button type="button" className="btn danger" onClick={() => setLines([])}>
                <Trash2 size={14} /> Clear
              </button>
            )}
          </div>

          {feedback && (
            <div className={`notice ${feedback.kind === 'ok' ? 'ok' : 'err'}`}>{feedback.text}</div>
          )}

          {lines.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
              Select products on the left to start billing.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lines.map((line) => (
                <div key={line.productId} className="cart-line">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{line.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      ₹{line.unitPrice.toFixed(2)} × {line.qty} = ₹{(line.unitPrice * line.qty).toFixed(2)}
                    </div>
                  </div>
                  <div className="row">
                    <button type="button" className="btn" aria-label={`Decrease ${line.name}`} onClick={() => updateQty(line.productId, -1)}>
                      <Minus size={13} />
                    </button>
                    <strong>{line.qty}</strong>
                    <button type="button" className="btn" aria-label={`Increase ${line.name}`} onClick={() => updateQty(line.productId, 1)}>
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="row">
            <label style={{ fontSize: '0.8rem', flex: 1 }}>
              Discount (%)
              <input
                type="number"
                min={0}
                max={100}
                className="input"
                style={{ width: '100%', marginTop: 4 }}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
              />
            </label>
            <label style={{ fontSize: '0.8rem', flex: 1 }}>
              Surcharge (₹)
              <input
                type="number"
                min={0}
                className="input"
                style={{ width: '100%', marginTop: 4 }}
                value={surchargeRupees}
                onChange={(e) => setSurchargeRupees(Number(e.target.value) || 0)}
              />
            </label>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span>₹{totals.subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ok)' }}>
              <span>Discount</span>
              <span>-₹{totals.discountAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--warn)' }}>
              <span>Surcharge</span>
              <span>+₹{totals.surchargeAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', marginTop: 4 }}>
              <span>Total</span>
              <span>₹{totals.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="row">
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="Hold note (e.g. Raju Electricals)..."
              value={holdLabel}
              onChange={(e) => setHoldLabel(e.target.value)}
            />
            <button type="button" className="btn" disabled={lines.length === 0} onClick={handleHold}>
              <PauseCircle size={15} /> Hold
            </button>
          </div>

          <button type="button" className="btn success" disabled={lines.length === 0} onClick={handleCheckout}>
            Complete Checkout (₹{totals.total.toFixed(2)})
          </button>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Held Carts ({heldCarts.length})</h2>
          </div>
          {heldCarts.length === 0 ? (
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>No held carts right now.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {heldCarts.map((h) => (
                <div key={h.id} className="cart-line">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{h.label}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      {h.lines.length} line(s) • Saved {new Date(h.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <button type="button" className="btn primary" onClick={() => handleResume(h)}>
                    <PlayCircle size={14} /> Resume
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
