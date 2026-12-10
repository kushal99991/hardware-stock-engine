import { useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import type { Category, Product, SaleRecord } from '../types/warehouse'

interface BackofficeScreenProps {
  products: Product[]
  sales: SaleRecord[]
  onUpdateProduct: (id: string, patch: Partial<Product>) => void
  onAddProduct: (product: Omit<Product, 'id'>) => void
  onResetDemoData: () => void
}

const EDIT_CATEGORIES: Category[] = ['Fasteners', 'Power Tools', 'Plumbing', 'Paint & Finishes']

export default function BackofficeScreen({
  products,
  sales,
  onUpdateProduct,
  onAddProduct,
  onResetDemoData,
}: BackofficeScreenProps) {
  const [newName, setNewName] = useState('')
  const [newSku, setNewSku] = useState('')
  const [newCategory, setNewCategory] = useState<Category>('Fasteners')
  const [newPrice, setNewPrice] = useState(120)
  const [newStock, setNewStock] = useState(25)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newSku.trim()) return
    onAddProduct({
      sku: newSku.trim().toUpperCase(),
      name: newName.trim(),
      category: newCategory,
      unitLabel: 'Unit',
      priceRupees: Math.max(1, newPrice),
      stock: Math.max(0, newStock),
      lowStockThreshold: 5,
    })
    setNewName('')
    setNewSku('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="panel">
        <div className="panel-head">
          <h2>Backoffice — Inventory Management</h2>
          <button type="button" className="btn" onClick={onResetDemoData}>
            <RotateCcw size={14} /> Reset Sample Data
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{p.sku}</td>
                  <td>
                    <input
                      className="input"
                      style={{ width: '100%', minWidth: 180 }}
                      value={p.name}
                      aria-label={`Name for ${p.sku}`}
                      onChange={(e) => onUpdateProduct(p.id, { name: e.target.value })}
                    />
                  </td>
                  <td>
                    <select
                      className="input"
                      value={p.category}
                      onChange={(e) => onUpdateProduct(p.id, { category: e.target.value as Category })}
                    >
                      {EDIT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      className="input"
                      style={{ width: 95 }}
                      aria-label={`Price for ${p.sku}`}
                      value={p.priceRupees}
                      onChange={(e) => onUpdateProduct(p.id, { priceRupees: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      className="input"
                      style={{ width: 85 }}
                      aria-label={`Stock for ${p.sku}`}
                      value={p.stock}
                      onChange={(e) => onUpdateProduct(p.id, { stock: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleAdd} className="row" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <input className="input" placeholder="SKU (e.g. FST-NUT-M10)" value={newSku} onChange={(e) => setNewSku(e.target.value)} />
          <input className="input" style={{ flex: 1, minWidth: 180 }} placeholder="New product name..." value={newName} onChange={(e) => setNewName(e.target.value)} />
          <select className="input" value={newCategory} onChange={(e) => setNewCategory(e.target.value as Category)}>
            {EDIT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="number" min={1} className="input" style={{ width: 90 }} value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value) || 1)} />
          <input type="number" min={0} className="input" style={{ width: 80 }} value={newStock} onChange={(e) => setNewStock(Number(e.target.value) || 0)} />
          <button type="submit" className="btn primary">
            <Plus size={14} /> Add Product
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Sales History ({sales.length})</h2>
        </div>
        {sales.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>No checkouts recorded yet.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Items</th>
                  <th>Subtotal</th>
                  <th>Discount</th>
                  <th>Surcharge</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontFamily: 'monospace' }}>{s.id}</td>
                    <td>{s.lines.map((l) => `${l.name} × ${l.qty}`).join(', ')}</td>
                    <td>₹{s.subtotal.toFixed(2)}</td>
                    <td>-₹{s.discountAmount.toFixed(2)}</td>
                    <td>+₹{s.surchargeAmount.toFixed(2)}</td>
                    <td><strong>₹{s.total.toFixed(2)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
