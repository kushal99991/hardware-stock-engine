import { SAMPLE_PRODUCTS } from '../data/sampleCatalog'
import type { CartLine, HeldCart, Product, SaleRecord, WarehouseState } from '../types/warehouse'

const STORAGE_KEY = 'hardware_stock_engine_v1_state'

export function createInitialState(): WarehouseState {
  return {
    products: SAMPLE_PRODUCTS.map((p) => ({ ...p })),
    heldCarts: [],
    sales: [],
  }
}

export function loadState(): WarehouseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<WarehouseState>
    if (!Array.isArray(parsed.products)) return createInitialState()
    return {
      products: parsed.products,
      heldCarts: Array.isArray(parsed.heldCarts) ? parsed.heldCarts : [],
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
    }
  } catch {
    return createInitialState()
  }
}

export function saveState(state: WarehouseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota errors in restricted environments
  }
}

export function computeTotals(lines: CartLine[], discountPercent: number, surchargeRupees: number) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0)
  const clampedDiscount = Math.max(0, Math.min(100, discountPercent || 0))
  const discountAmount = Number(((subtotal * clampedDiscount) / 100).toFixed(2))
  const surchargeAmount = Math.max(0, Number((surchargeRupees || 0).toFixed(2)))
  const total = Math.max(0, Number((subtotal - discountAmount + surchargeAmount).toFixed(2)))
  return { subtotal, discountAmount, surchargeAmount, total }
}

export function applyCheckout(
  state: WarehouseState,
  lines: CartLine[],
  discountPercent: number,
  surchargeRupees: number
): { nextState: WarehouseState; sale?: SaleRecord; error?: string } {
  if (lines.length === 0) {
    return { nextState: state, error: 'Cart is empty.' }
  }

  for (const line of lines) {
    const product = state.products.find((p) => p.id === line.productId)
    if (!product) return { nextState: state, error: `Unknown product: ${line.name}` }
    if (line.qty <= 0) return { nextState: state, error: `Invalid quantity for ${line.name}` }
    if (product.stock < line.qty) {
      return { nextState: state, error: `Insufficient stock for ${product.name} (${product.stock} left)` }
    }
  }

  const nextProducts: Product[] = state.products.map((p) => {
    const match = lines.find((l) => l.productId === p.id)
    return match ? { ...p, stock: p.stock - match.qty } : p
  })

  const totals = computeTotals(lines, discountPercent, surchargeRupees)
  const sale: SaleRecord = {
    id: `INV-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`,
    createdAt: new Date().toISOString(),
    lines: lines.map((l) => ({ ...l })),
    ...totals,
  }

  return {
    nextState: {
      ...state,
      products: nextProducts,
      sales: [sale, ...state.sales],
    },
    sale,
  }
}

export function holdCurrentCart(
  state: WarehouseState,
  label: string,
  lines: CartLine[],
  discountPercent: number,
  surchargeRupees: number
): WarehouseState {
  if (lines.length === 0) return state
  const held: HeldCart = {
    id: `HOLD-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
    label: label.trim() || `Contractor Hold #${state.heldCarts.length + 1}`,
    createdAt: new Date().toISOString(),
    lines: lines.map((l) => ({ ...l })),
    discountPercent,
    surchargeRupees,
  }
  return {
    ...state,
    heldCarts: [held, ...state.heldCarts],
  }
}
