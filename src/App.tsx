import { useEffect, useState } from 'react'
import { Store, PackageCheck } from 'lucide-react'
import CashierScreen from './components/CashierScreen'
import BackofficeScreen from './components/BackofficeScreen'
import {
  applyCheckout,
  createInitialState,
  holdCurrentCart,
  loadState,
  saveState,
} from './storage/localStore'
import type { CartLine, Product, WarehouseState } from './types/warehouse'

export default function App() {
  const [tab, setTab] = useState<'cashier' | 'backoffice'>('cashier')
  const [state, setState] = useState<WarehouseState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const handleCheckout = (lines: CartLine[], discountPercent: number, surchargeRupees: number): string | null => {
    const res = applyCheckout(state, lines, discountPercent, surchargeRupees)
    if (res.error) return res.error
    setState(res.nextState)
    return null
  }

  const handleHoldCart = (label: string, lines: CartLine[], discountPercent: number, surchargeRupees: number) => {
    setState((prev) => holdCurrentCart(prev, label, lines, discountPercent, surchargeRupees))
  }

  const handleDeleteHeldCart = (id: string) => {
    setState((prev) => ({
      ...prev,
      heldCarts: prev.heldCarts.filter((h) => h.id !== id),
    }))
  }

  const handleUpdateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }

  const handleAddProduct = (product: Omit<Product, 'id'>) => {
    setState((prev) => ({
      ...prev,
      products: [
        ...prev.products,
        { ...product, id: `p-${Date.now().toString().slice(-5)}` },
      ],
    }))
  }

  const lowStockCount = state.products.filter((p) => p.stock <= p.lowStockThreshold).length
  const totalRevenue = state.sales.reduce((sum, s) => sum + s.total, 0)

  return (
    <div className="shell">
      <header className="header">
        <div className="brand">
          <h1>Hardware Warehouse POS &amp; Inventory (v1)</h1>
          <p>Offline browser-only v1 starter • MIT License • Sample data only</p>
        </div>

        <nav className="tabs" aria-label="Workspace Views">
          <button
            type="button"
            className={`tab ${tab === 'cashier' ? 'active' : ''}`}
            onClick={() => setTab('cashier')}
          >
            <Store size={16} /> Cashier Register
          </button>
          <button
            type="button"
            className={`tab ${tab === 'backoffice' ? 'active' : ''}`}
            onClick={() => setTab('backoffice')}
          >
            <PackageCheck size={16} /> Backoffice Inventory
          </button>
        </nav>
      </header>

      <main className="container">
        <section className="kpi-strip" aria-label="Store Metrics">
          <div className="kpi-card">
            <div className="kpi-label">Active SKUs</div>
            <div className="kpi-val">{state.products.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Low Stock Items</div>
            <div className="kpi-val">{lowStockCount}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Held Carts</div>
            <div className="kpi-val">{state.heldCarts.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total Sales ({state.sales.length})</div>
            <div className="kpi-val">₹{totalRevenue.toFixed(2)}</div>
          </div>
        </section>

        {tab === 'cashier' ? (
          <CashierScreen
            products={state.products}
            heldCarts={state.heldCarts}
            onCheckout={handleCheckout}
            onHoldCart={handleHoldCart}
            onDeleteHeldCart={handleDeleteHeldCart}
          />
        ) : (
          <BackofficeScreen
            products={state.products}
            sales={state.sales}
            onUpdateProduct={handleUpdateProduct}
            onAddProduct={handleAddProduct}
            onResetDemoData={() => setState(createInitialState())}
          />
        )}
      </main>
    </div>
  )
}
