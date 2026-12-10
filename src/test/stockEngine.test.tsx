import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { applyCheckout, computeTotals, createInitialState } from '../storage/localStore'

describe('Hardware Stock Engine Store & UI', () => {
  it('computes subtotal, discount, surcharge, and deducts stock on checkout', () => {
    const state = createInitialState()
    const item = state.products[0] // Hex Bolt M8 Stainless, ₹12.50, stock 240
    const totals = computeTotals(
      [{ productId: item.id, sku: item.sku, name: item.name, unitPrice: item.priceRupees, qty: 4 }],
      10,
      5
    )
    expect(totals.subtotal).toBe(50)
    expect(totals.discountAmount).toBe(5)
    expect(totals.total).toBe(50)

    const { nextState, sale, error } = applyCheckout(
      state,
      [{ productId: item.id, sku: item.sku, name: item.name, unitPrice: item.priceRupees, qty: 4 }],
      10,
      5
    )
    expect(error).toBeUndefined()
    expect(sale?.total).toBe(50)
    expect(nextState.products[0].stock).toBe(236)
  })

  it('supports Cashier category filter, Hold/Resume, Checkout, and live Backoffice stock edits', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Filter by Power Tools
    await user.click(screen.getByRole('button', { name: 'Power Tools' }))
    expect(screen.getByText('Cordless Hammer Drill 18V')).toBeInTheDocument()
    expect(screen.queryByText('Hex Bolt M8 Stainless')).not.toBeInTheDocument()

    // Add drill to cart and Hold
    const addButtons = screen.getAllByRole('button', { name: /Add to Cart/i })
    await user.click(addButtons[0])
    await user.type(screen.getByPlaceholderText(/Hold note/i), 'Patel Builders')
    await user.click(screen.getByRole('button', { name: /Hold/i }))
    expect(screen.getByText('Patel Builders')).toBeInTheDocument()

    // Resume and Complete Checkout
    await user.click(screen.getByRole('button', { name: /Resume/i }))
    await user.click(screen.getByRole('button', { name: /Complete Checkout/i }))
    expect(screen.getByText(/Checkout completed for ₹4250\.00/i)).toBeInTheDocument()

    // Switch to Backoffice and verify Sales History + live Price edit
    await user.click(screen.getByRole('button', { name: /Backoffice Inventory/i }))
    expect(screen.getByText(/Sales History \(1\)/i)).toBeInTheDocument()

    const priceInput = screen.getByLabelText('Price for FST-M8-BLT')
    await user.clear(priceInput)
    await user.type(priceInput, '15')

    await user.click(screen.getByRole('button', { name: /Cashier Register/i }))
    expect(screen.getByText('₹15.00')).toBeInTheDocument()
  })
})
