# Vendor Insights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A vendor-only `/insights` page showing the shop's order count, sales, items sold, top 5 best sellers and busy hours by pickup time, for Today / Last 7 days / All time, updating live.

**Architecture:** A custom hook listens to the vendor's orders through the existing `subscribeToVendorOrders` service. Pure functions in `insightsLogic.js` filter and count them. `InsightsPage.jsx` renders the results. No new Firestore data. The existing orders read rule is reused and annotated.

**Tech Stack:** React 19, React Router 8 (`react-router`), Firebase 13 Firestore, Vitest 5 + Testing Library, plain CSS.

**Spec:** `docs/superpowers/specs/2026-12-15-vendor-insights-design.md`

## Global Constraints

- All new code in `src/features/vendor-insights/`. Every new file starts with the header comment `// Feature: Vendor Insights · 2411761`.
- Commit messages start with `[2411761] Vendor Insights: `.
- No new npm dependencies. No chart library: bars are plain CSS.
- No new Firestore collections, fields or writes.
- Busy hours use the order's `pickupTime` (`"HH:MM"`), grouped by hour, earliest first, only hours with orders.
- Period filter uses `createdAt`. Default period is **All time**. An order with no `createdAt` yet counts as "now".
- Best sellers: top 5, grouped by `itemId`, ranked by quantity desc then name asc; sales = sum of `price × qty`.
- Money shows as `RM` + two decimals, e.g. `RM 312.40`.
- Use the app's existing classes (`card`, `section-title`, `muted`, `btn`) and CSS variables (`--green`, `--green-light`, `--radius`).
- Code must stay simple enough for 2411761 to explain line by line in the demo.
- Baseline: `npx vitest run` passes 25 tests in 5 files before Task 1.

## Review Focus

1. Orders with a missing or malformed `pickupTime` (e.g. old test orders): they still count in the summary and best sellers but are skipped in busy hours, with no crash. Pinned in Task 2.
2. A just-placed order whose `createdAt` is still `null`: it appears under Today. Pinned in Task 1.
3. The same item sold at different prices over time (price edited in the menu): sales use each order's stored price, not today's price. Pinned in Task 2.
4. Floating-point totals such as 0.1 + 0.2: shown as `RM 0.30`, never `RM 0.30000000000000004`. Pinned in Task 4.
5. Firestore refusing the query (rules not deployed, wrong account): the page shows the error message instead of a blank page or a spinner forever. Pinned in Tasks 3 and 4.

---

### Task 1: Period filter and summary

**Files:**
- Create: `src/features/vendor-insights/insightsLogic.js`
- Test: `src/__tests__/insights.test.js`

**Interfaces:**
- Produces:
  - `PERIODS`: `[{ id: 'today', label: 'Today' }, { id: 'week', label: 'Last 7 days' }, { id: 'all', label: 'All time' }]`
  - `filterByPeriod(orders: Order[], period: 'today' | 'week' | 'all', now: Date = new Date()): Order[]`
  - `summarizeOrders(orders: Order[]): { orderCount: number, sales: number, itemsSold: number }`
  - `Order` is the shape from `subscribeToVendorOrders`: `{ id, items: [{ itemId, name, price, qty }], total, pickupTime, createdAt: Timestamp | null, ... }`

- [ ] **Step 1: Write the failing tests**

Create `src/__tests__/insights.test.js` with the feature header comment and a small helper that builds orders. Fake `createdAt` with `{ toMillis: () => ms }`.

```js
import { describe, it, expect } from 'vitest'
import { PERIODS, filterByPeriod, summarizeOrders } from '../features/vendor-insights/insightsLogic.js'

// Local time: 15 Dec 2026, 2:00 pm
const NOW = new Date(2026, 11, 15, 14, 0)
const at = (date) => ({ toMillis: () => date.getTime() })
const order = (createdAt, extra = {}) => ({ items: [], total: 0, pickupTime: '12:00', createdAt, ...extra })

describe('filterByPeriod', () => {
  const todayMorning = order(at(new Date(2026, 11, 15, 8, 0)))
  const sixDaysAgo   = order(at(new Date(2026, 11, 9, 0, 30)))
  const sevenDaysAgo = order(at(new Date(2026, 11, 8, 23, 59)))
  const pending      = order(null)
  const all = [todayMorning, sixDaysAgo, sevenDaysAgo, pending]

  it('lists the three periods in order', () => {
    expect(PERIODS.map((p) => p.id)).toEqual(['today', 'week', 'all'])
  })
  it('today keeps orders from local midnight onwards', () => {
    expect(filterByPeriod(all, 'today', NOW)).toEqual([todayMorning, pending])
  })
  it('week keeps today plus the previous 6 days', () => {
    expect(filterByPeriod(all, 'week', NOW)).toEqual([todayMorning, sixDaysAgo, pending])
  })
  it('all keeps everything', () => {
    expect(filterByPeriod(all, 'all', NOW)).toEqual(all)
  })
  it('counts an order without createdAt as now', () => {
    expect(filterByPeriod([pending], 'today', NOW)).toEqual([pending])
  })
})

describe('summarizeOrders', () => {
  it('adds up orders, sales and items sold', () => {
    const orders = [
      order(null, { total: 19, items: [{ itemId: 'a', name: 'A', price: 9.5, qty: 2 }] }),
      order(null, { total: 6.5, items: [{ itemId: 'b', name: 'B', price: 6.5, qty: 1 }] }),
    ]
    expect(summarizeOrders(orders)).toEqual({ orderCount: 2, sales: 25.5, itemsSold: 3 })
  })
  it('returns zeros for no orders', () => {
    expect(summarizeOrders([])).toEqual({ orderCount: 0, sales: 0, itemsSold: 0 })
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/__tests__/insights.test.js`
Expected: FAIL, cannot resolve `../features/vendor-insights/insightsLogic.js`

- [ ] **Step 3: Implement `PERIODS`, `filterByPeriod` and `summarizeOrders` in `insightsLogic.js`**

Start of period: `today` = local midnight of `now`; `week` = local midnight 6 days before `now` (`new Date(y, m, d - 6)`); `all` returns the input array unchanged. An order's time is `createdAt?.toMillis?.() ?? now.getTime()`. `sales` sums `order.total`; `itemsSold` sums every item's `qty`. Short comments on each function, in the style of `src/features/ratings/ratingsLogic.js`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/__tests__/insights.test.js`
Expected: PASS, 7 tests

- [ ] **Step 5: Commit**

```bash
git add src/features/vendor-insights/insightsLogic.js src/__tests__/insights.test.js
git commit -m "[2411761] Vendor Insights: add period filter and order summary"
```

---

### Task 2: Best sellers and busy hours

**Files:**
- Modify: `src/features/vendor-insights/insightsLogic.js`
- Test: `src/__tests__/insights.test.js`

**Interfaces:**
- Consumes: the `order()` test helper from Task 1.
- Produces:
  - `getBestSellers(orders: Order[], limit: number = 5): { itemId: string, name: string, qty: number, sales: number }[]`
  - `getBusyHours(orders: Order[]): { hour: number, count: number }[]`, where `hour` is 0–23
  - `formatHour(hour: number): string`, e.g. `0 → '12 am'`, `9 → '9 am'`, `12 → '12 pm'`, `13 → '1 pm'`

- [ ] **Step 1: Write the failing tests**

Add to the existing test file:

```js
import { getBestSellers, getBusyHours, formatHour } from '../features/vendor-insights/insightsLogic.js'

const line = (itemId, name, price, qty) => ({ itemId, name, price, qty })

describe('getBestSellers', () => {
  const orders = [
    order(null, { items: [line('latte', 'Iced Spanish Latte', 9.5, 2), line('pizza', 'Beef Pepperoni Pizza', 22.9, 1)] }),
    order(null, { items: [line('latte', 'Iced Spanish Latte', 10, 1), line('chop', 'Grilled Chicken Chop', 16.9, 3)] }),
  ]
  it('ranks by quantity, then by name', () => {
    expect(getBestSellers(orders).map((i) => i.itemId)).toEqual(['chop', 'latte', 'pizza'])
  })
  it('adds sales using the price stored on each order', () => {
    const latte = getBestSellers(orders).find((i) => i.itemId === 'latte')
    expect(latte).toEqual({ itemId: 'latte', name: 'Iced Spanish Latte', qty: 3, sales: 29 })
  })
  it('keeps only the top 5 by default', () => {
    const many = [order(null, { items: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => line(id, id, 1, 1)) })]
    expect(getBestSellers(many)).toHaveLength(5)
  })
})

describe('getBusyHours', () => {
  it('groups orders by pickup hour, earliest first', () => {
    const orders = ['13:45', '12:00', '12:59', '09:15'].map((t) => order(null, { pickupTime: t }))
    expect(getBusyHours(orders)).toEqual([
      { hour: 9, count: 1 }, { hour: 12, count: 2 }, { hour: 13, count: 1 },
    ])
  })
  it('skips missing or malformed pickup times', () => {
    const orders = [undefined, '', 'soon', '25:00', '12:30'].map((t) => order(null, { pickupTime: t }))
    expect(getBusyHours(orders)).toEqual([{ hour: 12, count: 1 }])
  })
})

describe('formatHour', () => {
  it('shows 12-hour labels', () => {
    expect([0, 9, 12, 13, 23].map(formatHour)).toEqual(['12 am', '9 am', '12 pm', '1 pm', '11 pm'])
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/__tests__/insights.test.js`
Expected: FAIL, `getBestSellers is not a function` (and the same for the other two)

- [ ] **Step 3: Implement `getBestSellers`, `getBusyHours` and `formatHour` in `insightsLogic.js`**

Best sellers: build a `Map` keyed by `itemId`, then sort with `b.qty - a.qty || a.name.localeCompare(b.name)` and `slice(0, limit)`. Busy hours: accept a `pickupTime` only if it matches `/^([01]\d|2[0-3]):[0-5]\d$/`; count per hour in a `Map`, then sort by `hour`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/__tests__/insights.test.js`
Expected: PASS, 13 tests

- [ ] **Step 5: Commit**

```bash
git add src/features/vendor-insights/insightsLogic.js src/__tests__/insights.test.js
git commit -m "[2411761] Vendor Insights: add best sellers and busy hours"
```

---

### Task 3: Live orders hook

**Files:**
- Create: `src/features/vendor-insights/useVendorInsights.js`
- Test: `src/__tests__/useVendorInsights.test.jsx`

**Interfaces:**
- Consumes: `subscribeToVendorOrders(ownerUid, onData, onError): () => void` from `src/services/orders.js` (existing).
- Produces: `useVendorInsights(ownerUid: string | undefined): { orders: Order[], loading: boolean, error: string | null }`

- [ ] **Step 1: Write the failing tests**

Mock the service with `vi.mock('../services/orders.js', () => ({ subscribeToVendorOrders: vi.fn() }))` and use `renderHook` and `act` from `@testing-library/react`. The mock implementation saves `onData`/`onError` into variables and returns a `vi.fn()` unsubscribe.

Tests:
- `it('starts loading and subscribes with the owner uid')`: `loading === true`, `orders` equals `[]`, `subscribeToVendorOrders` called with `'owner-1'` as its first argument.
- `it('returns orders when Firestore sends them')`: after `act(() => onData([{ id: 'o1' }]))`, expect `{ orders: [{ id: 'o1' }], loading: false, error: null }`.
- `it('returns the error message when Firestore refuses')`: after `act(() => onError(new Error('Missing or insufficient permissions.')))`, expect `loading === false` and `error === 'Missing or insufficient permissions.'`.
- `it('unsubscribes on unmount')`: after `unmount()`, the returned unsubscribe mock was called once.
- `it('does not subscribe without a uid')`: `renderHook(() => useVendorInsights(undefined))`, so `subscribeToVendorOrders` is not called.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/__tests__/useVendorInsights.test.jsx`
Expected: FAIL, cannot resolve `useVendorInsights.js`

- [ ] **Step 3: Implement `useVendorInsights(ownerUid)`**

`useState` holding `{ orders: [], loading: true, error: null }`; a `useEffect` on `[ownerUid]` that returns early without a uid, otherwise returns the unsubscribe from `subscribeToVendorOrders` (this is the "onSnapshot + unsubscribe" the briefing asks for, so put a comment saying so).

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/__tests__/useVendorInsights.test.jsx`
Expected: PASS, 5 tests

- [ ] **Step 5: Commit**

```bash
git add src/features/vendor-insights/useVendorInsights.js src/__tests__/useVendorInsights.test.jsx
git commit -m "[2411761] Vendor Insights: add live orders hook"
```

---

### Task 4: Insights page

**Files:**
- Create: `src/features/vendor-insights/InsightsPage.jsx`
- Create: `src/features/vendor-insights/insights.css`
- Test: `src/__tests__/InsightsPage.test.jsx`

**Interfaces:**
- Consumes: `useVendorInsights` (Task 3); `PERIODS`, `filterByPeriod`, `summarizeOrders`, `getBestSellers`, `getBusyHours`, `formatHour` (Tasks 1–2); `useAuth()` from `src/hooks/useAuth.js` (returns `{ user }`); `Loading` from `src/components/Status.jsx`.
- Produces: `export default function InsightsPage()`, a page component with no props.

Page layout, top to bottom:
1. `← Dashboard` link to `/dashboard`.
2. `<h2 className="section-title">Shop insights</h2>`.
3. Three period buttons from `PERIODS`, with the selected one marked `aria-pressed="true"`. Default `'all'`.
4. Summary card with three figures labelled `Orders`, `Sales`, `Items sold`.
5. `Best sellers` section: ordered list showing name, `N sold`, `RM x.xx`.
6. `Busy hours (by pickup time)` section: one row per hour with `formatHour` label, a bar `div` whose `style.width` is `count / maxCount * 100` percent, and the count.
7. If the filtered list is empty, sections 4–6 are replaced by `<p className="muted">No orders in this period.</p>`.

Loading shows `<Loading />`. An error shows `<p className="field-error" role="alert">Could not load insights: {error}</p>`. Don't reuse `ErrorMessage` from `Status.jsx`: its text is hard-coded to "Could not load menus". Money uses a local `formatRM(n)` that returns `` `RM ${n.toFixed(2)}` ``.

- [ ] **Step 1: Write the failing tests**

Mock `../features/vendor-insights/useVendorInsights.js` (`useVendorInsights: vi.fn()`) and `../hooks/useAuth.js` (`useAuth: () => ({ user: { uid: 'owner-1' } })`). Render inside `<MemoryRouter>` from `react-router`. Orders in the tests have `createdAt: null`, so they count under every period.

Tests:
- `it('shows the summary, best sellers and busy hours')`: two orders (`total: 19`, latte ×2 at 9.5, pickup `'12:30'`; `total: 6.5`, americano ×1, pickup `'09:00'`). Expect the text `RM 25.50`, `Iced Spanish Latte`, `2 sold`, `12 pm` and `9 am`.
- `it('rounds sales to two decimals')`: orders with totals `0.1` and `0.2`, so expect `RM 0.30`.
- `it('starts on All time and switches period')`: the `All time` button has `aria-pressed="true"`. Click `Today` with `userEvent`, and `Today` becomes pressed.
- `it('shows an empty message when there are no orders')`: `orders: []`, so expect `No orders in this period.`
- `it('shows the error message from Firestore')`: `error: 'Missing or insufficient permissions.'`, so expect the alert to read `Could not load insights: Missing or insufficient permissions.`

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/__tests__/InsightsPage.test.jsx`
Expected: FAIL, cannot resolve `InsightsPage.jsx`

- [ ] **Step 3: Implement `InsightsPage.jsx` and `insights.css`**

Import `./insights.css` in the page. CSS needs only: the period button row (selected button uses `var(--green)`), a three-column summary grid, and busy-hour rows with a bar (`background: var(--green)`, `border-radius: var(--radius)`, `height: 0.8rem`). Prefix every class with `insights-` so it can't clash with teammates' styles.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/__tests__/InsightsPage.test.jsx`
Expected: PASS, 5 tests

- [ ] **Step 5: Commit**

```bash
git add src/features/vendor-insights/InsightsPage.jsx src/features/vendor-insights/insights.css src/__tests__/InsightsPage.test.jsx
git commit -m "[2411761] Vendor Insights: add insights page"
```

---

### Task 5: Route, dashboard link, rule note and AI log

**Files:**
- Modify: `src/App.jsx` (vendor-only routes, next to `dashboard`)
- Modify: `src/pages/DashboardPage.jsx` (shop card)
- Modify: `firestore.rules` (`match /orders/{orderId}` read rule)
- Modify: `AI_USAGE.md` (new entry at the end)

**Interfaces:**
- Consumes: `InsightsPage` default export (Task 4).

- [ ] **Step 1: Add the route**

In `src/App.jsx`, add a lazy import next to the others: `const InsightsPage = lazy(() => import('./features/vendor-insights/InsightsPage.jsx'))`. Inside the existing `<Route element={<RoleRoute roles={['vendor']} />}>`, after the `dashboard` route, add `<Route path="insights" element={<InsightsPage />} />` with the comment `{/* Vendor Insights · 2411761 */}`.

- [ ] **Step 2: Add the dashboard link**

In `src/pages/DashboardPage.jsx`, import `Link` from `react-router` and add `<Link to="/insights" className="btn">View insights</Link>` inside the `dashboard-shop` card, after the open/close toggle, with the comment `{/* Vendor Insights · 2411761 */}`.

- [ ] **Step 3: Annotate the rule**

Above the `allow read` in `match /orders/{orderId}`, add:

```
// ── Vendor Insights · 2411761 ──
// The insights page reads only this vendor's orders, using
// where('vendorOwnerUid', '==', uid). This rule lets a vendor
// read an order only when vendorOwnerUid is their own uid,
// so the query must filter on it or Firestore refuses it.
```

No rule logic changes, so nothing needs deploying for this feature.

- [ ] **Step 4: Add the AI usage entry**

Append an entry to `AI_USAGE.md` in the same format as the others (Name, Matric 2411761, Date, AI Tool: Claude Code, Branch `feature-vendor-insights`, Purpose, AI Assistance, Human Verification, Remaining Limitations). Leave the Name field and the "Human Verification" lines for 2411761 to fill in themselves, since the briefing requires these entries in their own words.

- [ ] **Step 5: Run the whole suite, lint and build**

Run: `npx vitest run`
Expected: PASS, 8 files, 48 tests (25 existing + 23 new)

Run: `npm run lint`
Expected: no errors in `src/features/vendor-insights/`

Run: `npm run build`
Expected: build completes (the existing large-bundle warning is fine)

- [ ] **Step 6: Check it in the browser**

Run `npm run dev`. Sign in as the Palas Coffee vendor, open the dashboard, and click **View insights**. Check that the period buttons change the numbers. In a second browser, sign in as a student, order from Palas Coffee, and watch the vendor's insights update without a reload. Then sign in as a student and open `/insights` directly: the vendor-only route must turn them away.

- [ ] **Step 7: Commit**

```bash
git add src/App.jsx src/pages/DashboardPage.jsx firestore.rules AI_USAGE.md
git commit -m "[2411761] Vendor Insights: add route, dashboard link and rule note"
```
