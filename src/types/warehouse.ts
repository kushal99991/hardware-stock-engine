export type Category = 'Fasteners' | 'Power Tools' | 'Plumbing' | 'Paint & Finishes'

export interface Product {
  id: string
  sku: string
  name: string
  category: Category
  unitLabel: string
  priceRupees: number
  stock: number
  lowStockThreshold: number
}

export interface CartLine {
  productId: string
  sku: string
  name: string
  unitPrice: number
  qty: number
}

export interface HeldCart {
  id: string
  label: string
  createdAt: string
  lines: CartLine[]
  discountPercent: number
  surchargeRupees: number
}

export interface SaleRecord {
  id: string
  createdAt: string
  lines: CartLine[]
  subtotal: number
  discountAmount: number
  surchargeAmount: number
  total: number
}

export interface WarehouseState {
  products: Product[]
  heldCarts: HeldCart[]
  sales: SaleRecord[]
}
