# Vendor Insights — design

Feature owner: 2411761 · Branch: `feature-vendor-insights` · Folder: `src/features/vendor-insights/`

## Intent

From the BICS 3301 briefing (feature 6): the shop owner sees **best sellers and busy hours**, reading only their own orders. Like every group feature it needs a screen, data, a rule and (for v1.1) an offline part. It must be small and plain enough to explain line by line in the Week 14 demo and the individual report.

## Goals

- A vendor-only **Insights** page showing, for a chosen period:
  - summary: number of orders, total sales (RM), items sold
  - best sellers: top 5 items by quantity sold, with sales per item
  - busy hours: orders grouped by the hour of their **pickup time**
- Numbers update live when new orders arrive.
- Logic is in plain, tested functions.

## Non-goals

- Charts libraries, exports, comparisons between periods, insights across shops.
- Storing any new data in Firestore.
- Offline support (comes with v1.1, due 27 Dec).

## Anti-goals

- Code the owner cannot explain in the demo.
- Any change that lets someone other than the shop's vendor read its orders.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Insights card inside the existing vendor dashboard | Least code, but it lives in a shared file and misses the briefing's own "screen and route" and custom-hook items. |
| **B** | **Own `/insights` page, computed in the browser from the vendor's orders** | Matches the briefing checklist, all code in the feature folder, no new data. Rule part reuses the existing orders read rule. |
| C | Running totals saved in Firestore on every order | Would give a new rule, but students' orders would need write access to the shop's stats (fakeable), and the Spark plan has no server functions. Dropped. |

**Chosen: B** (by the owner).

## Decisions

- **Busy hours use the order's `pickupTime`** (`"HH:MM"`), grouped by hour (owner's call). Only hours with at least one order are listed, earliest first, shown as plain CSS bars.
- **Period filter:** Today · Last 7 days · All time, based on the order's `createdAt`, since `pickupTime` has no date. Default is **All time**. Orders whose `createdAt` is not yet set (just placed, server time pending) count as "now".
- **Which orders count:** all orders for the shop, any status (Received to Collected). Cancelled orders are deleted from Firestore, so they never appear.
- **Best sellers:** grouped by `itemId`, ranked by quantity, ties broken by name; sales = sum of `price × qty`.
- **Empty period:** a "No orders in this period" message instead of empty sections.
- **Access:** route inside the existing vendor-only `RoleRoute`; "View insights" link on the vendor dashboard.

## Data and rule

- **Data:** reads the existing `orders` collection with `where('vendorOwnerUid', '==', uid)`. No new fields or collections. Order fields used: `items[] {itemId, name, price, qty}`, `total`, `pickupTime`, `createdAt`.
- **Rule:** the existing `orders` read rule already allows only the assigned vendor owner (plus the student and admins). It is left as is and marked with a `Vendor Insights · 2411761` comment explaining that the insights query depends on it, because the query must filter on `vendorOwnerUid` for the rule to allow it.

## Files

New, in `src/features/vendor-insights/` (each with a header comment naming the feature and 2411761):

- `insightsLogic.js`: pure functions for the period filter, summary, best sellers and busy hours.
- `useVendorInsights.js`: custom hook, `onSnapshot` on the vendor's orders, unsubscribes on unmount.
- `InsightsPage.jsx`: the screen.
- `insights.css`: styles for the page and bars.
- `src/__tests__/insights.test.js`: tests for `insightsLogic.js`.

Small edits to shared files: one route in `src/App.jsx`, one link in `src/pages/DashboardPage.jsx`, one comment in `firestore.rules`.

## Left to the builder

Exact layout and styling, within the app's existing `card` / `section-title` / `muted` classes; hour label format (e.g. "12 pm"); whether the hook reuses `subscribeToVendorOrders` from `src/services/orders.js` or queries directly.
