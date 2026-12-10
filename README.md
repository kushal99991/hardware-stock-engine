# Hardware Warehouse POS & Inventory (v1)

An offline, browser-only hardware store point-of-sale (POS) and backoffice inventory web app built with React and TypeScript using sample/made-up product data.

## Current Features (v1)
- **Cashier Register Screen**: Category tabs (`Fasteners`, `Power Tools`, `Plumbing`, `Paint & Finishes`), search filter, cart drawer, discount/surcharge inputs, Hold/Resume carts, and checkout.
- **Backoffice Screen**: Live inventory editor (update names, categories, prices, stock counts, or add new SKUs) plus sales history log.
- **Offline Storage**: Persists catalog, held carts, and sales history locally in `localStorage`.

## Known v1 Limitations (Planned Roadmap)
- Uses plain JSON in `localStorage` (not yet a checksummed append-only byte log on IndexedDB with crash/torn-write recovery).
- Single-tab only (opening multiple tabs does not yet coordinate via Leader Election, Fencing Tokens, or Stock Locking).
- Tracks flat single-unit counts and decimal currency (not yet a `Carton -> Pack -> Single` container-breaking solver or integer-paise line allocator).
- Does not yet re-validate held carts against live Backoffice edits or enforce 18+ age / disabled-unit / role guards.

## Run Locally
```bash
npm install
npm run dev
```

## Run Tests
```bash
npm test
npm run build
```
