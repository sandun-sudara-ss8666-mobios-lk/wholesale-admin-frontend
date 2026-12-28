# Dashboard API gap analysis

Both dashboards use the existing `/dashboard` route and [BizzDashboard.jsx](src/pages/Admin/Dashboard/BizzDashboard.jsx). Super Admin and MainVendor share the Super Vendor layout. Resellers use their linked shop. Staff retain their existing view.

[useDashboardData.js](src/pages/Admin/Dashboard/useDashboardData.js) loads the sections independently. [dashboardMetrics.js](src/pages/Admin/Dashboard/dashboardMetrics.js) and [dashboardContent.js](src/pages/Admin/Dashboard/dashboardContent.js) calculate the displayed values. Paths below are relative to the configured API base (`/api/v1`). All proposed contracts are documentation only.

## Existing integrations

### Super Vendor

| Account | Existing request | Dashboard use and scope |
| --- | --- | --- |
| Super Admin | `GET /wholesale/central/stats` | Master product total, active count and total store adoptions. Active reflects catalogue status. An active product can also be low or out of stock. |
| Super Admin | `GET /wholesale/central/products` with `stockStatus=LOW_STOCK` or `OUT_OF_STOCK`, `limit=5` | Each response's full total drives the card and share of total. The first page supplies alert examples. Low means 1–20 units and out means zero. |
| Super Admin | Same list with `sort=MOST_ADOPTED&limit=20` or `sort=newFirst&limit=5` | Top 20 Popular Products uses distinct adopting shops per product. Category Performance weights the top 20 by those counts. Recent products supply notifications. |
| Super Admin | `GET /vendor/admin/directory?catalogue=PUBLISHED&page=1&limit=1` | Registered uses `counts.total`. Active uses the filtered total of sellers with published listings. Pending equals registered minus active. The adoption ring shows active as a percentage of registered. |
| Super Admin | `POST /reports/preview` with `MAIN_STORE_ORDER_DETAILS` or `MAIN_STORE_ADJUSTMENTS_AND_AUDIT_TRAIL` | Sales trend uses completed order value. The last 30 days of catalogue audit records, filtered by `search=Catalogue`, supply price and stock changes. |
| MainVendor | `POST /vendor/list` with no status, `ACTIVE` and `INACTIVE` | Adoption cards and ring use vendor account status. Any remaining accounts appear separately. Publication status requires directory permissions. |
| MainVendor | `POST /products/list` with `storefront=true`, also filtered by `category_id` for category totals | Public listings drive trends, popular products and category totals. Without a linked shop, stock covers distinct catalogue products in public listings created within the selected interval. Private sales are unavailable. |
| MainVendor with a shop | `GET /wholesale/shops/:shopId/catalog` with the stock and recent filters above, plus authorized `DROPSHIPPER_ORDER_DETAILS` via `POST /reports/preview` | Visible catalogue total, in-stock count (total minus out), stock alerts and the account's own shop sales. |
| Both | `POST /products/list` with `sort_by=LATEST`, `limit=100`, paged through the comparison period | Super Admin uses `is_admin=Y` and `status=ALL`. MainVendor sees public listings only. A surviving listing linked to a master product counts as one selection on its creation date. Group by master ID for the top five and compare equal windows. The adoption panel compares month-to-date selections with matching dates last month. |
| Both | Product, adoption and stock results above | Business Insights derives the selection leader, listings with above-average views and zero orders, stock warnings and, for Super Admin, unpublished seller counts. Only the forecast is illustrative. |

### Reseller

| Existing request | Dashboard use and calculation |
| --- | --- |
| `GET /wholesale/shops/:shopId/catalog?listed=true`, paged at 100 | Total Products Added includes drafts and published listings. Current stock drives warnings. SKU, name, category and images enrich product sales. |
| `POST /products/list` with `vendor_id`, `shop_id`, `status=ALL`, `sort_by=LATEST` | Current-month catalogue additions for the shop. Product growth compares today's listing count with that count less surviving additions. |
| `POST /reports/preview` with `DROPSHIPPER_ORDER_DETAILS` | Monthly orders, monthly sales, Sales Trend, Store Performance and Store Health. Delivery rate is completed orders divided by all orders in the chosen period. The rate change is in percentage points. Sales and order growth compare equal periods. |
| `POST /reports/preview` with `DROPSHIPPER_SALES` | Top Selling Products sums net sales by matched product and combines variants. Positive totals determine product shares, Popular Categories and category preference for recommendations. Unmatched sales stay in the report under their original names. Unknown categories appear as Unclassified. |
| `POST /dashboard/count` with `shop_id` | Orders Overview uses all-time total and completed order counters. In progress sums pending, confirmed, packaging, out for delivery and delivery incomplete. Cancelled orders can make the displayed subtotals smaller than total orders. |
| `POST /refund-request/list` with `vendor_id`, `status=PENDING`, `page=1`, `limit=1` | Pending refund count for notifications. |
| `GET /wholesale/shops/:shopId/catalog` with `published=false`, `sort=newFirst`, `limit=40` | Recommendations take up to 15 recent in-stock products that have no listing, excluding drafts. Rank by the shop's category sales when available. Add to Store opens the existing editor using `GET` and `PATCH /wholesale/shops/:shopId/catalog/:productId`. |

### Shared conventions

- Super Admin and Reseller resolve category names via `POST /categories/list`. MainVendor uses the same source for public category filters. Category shares group the tail as Other when more than four categories have positive values.
- MainVendor and Reseller use `GET /wholesale/notifications` for new-product messages and unread counts. Opening an unread message uses `PUT /wholesale/notifications/:id/read`. Stock alerts are current observations without an invented event time.
- Report requests use the signed-in user's report role, `date_from`, `page` and `limit=200`. A missing shop or denied reporting permission never triggers a request for another role's data. Reports provide the currency. Dates follow Asia/Colombo. Trends cover 7, 30, 90 or 365 days with daily, daily, weekly or calendar-month grouping respectively.
- Completed sales sum billed values for `DELIVERED` and `HAND_OVER`. Monthly growth compares month to date with matching dates in the previous month, capped at month end. Missing or zero comparison denominators produce no growth percentage. Store performance periods are 7, 30 or 90 days.
- Share uses the signed-in shop slug and configured storefront domain. Quick Actions, Help and the partner banner use existing application routes. Refresh Stock reloads catalogue data. The existing catalogue write flow handles automatic synchronization.

### Master catalogue sales

Both `GET /wholesale/central/products` and `GET /wholesale/shops/:shopId/catalog` supply `items[].portalUnitsSold` in the current workspace contract. The Super Admin table and reseller cards display this all-time sum of order-line quantities across A2Z shops and variants for the master product, including products the reseller has yet to add. Only delivered and hand-over orders count. [catalogSales.js](src/utils/catalogSales.js) displays `0` when the total is zero, missing or invalid. Neither `shopUnitsSold` nor `shopCount` substitutes for this field. This total has no date dimension and cannot replace period sales, shop revenue or adoption counts.

## Temporary data and proposed APIs

Exactly three entries in [dashboardDemo.js](src/pages/Admin/Dashboard/dashboardDemo.js) supply illustrative values. [DashboardPanels.jsx](src/pages/Admin/Dashboard/DashboardPanels.jsx) labels them as demo data. They never substitute for failed, empty or unauthorized API responses. All response shapes below describe future API contracts. The server should derive access from the authenticated account and verify ownership of any shop identifier.

### Super Vendor · Reseller Adoption Overview · Potential Resellers

- **Missing data** — The eligible prospect population. Both seller lists start with registered accounts and omit prospects.
- **Exact demo** — `dashboardDemo.potentialResellers = 50000` in `src/pages/Admin/Dashboard/dashboardDemo.js`.
- **Proposed request** — `GET /wholesale/analytics/reseller-potential` with `asOf=YYYY-MM-DD`.
- **Response shape** — `{ asOf: string, eligibleProspects: number }`.
- **Calculation** — Count distinct eligible prospects in the caller's authorized market as of the business date. Deduplicate leads and exclude those already registered. Keep the adoption denominator as registered sellers.

### Reseller · My Store Performance · Visitors

- **Missing data** — Distinct storefront visitors for consecutive periods. Product views can include repeated hits and provide no shop-wide visitor identity or daily history.
- **Exact demo** — `dashboardDemo.visitorGrowth = { 7: 4, 30: 12, 90: 17 }` in `src/pages/Admin/Dashboard/dashboardDemo.js`. These display as +4%, +12% and +17%.
- **Proposed request** — `GET /wholesale/shops/:shopId/analytics/visitors` with `through=YYYY-MM-DD` and `days` set to 7, 30 or 90.
- **Response shape** — `{ currentUnique: number, previousUnique: number, growthPct: number | null }`.
- **Calculation** — Count distinct visitors separately in the current and preceding windows of equal length. Exclude bots and internal traffic. Compute `100 × (current − previous) / previous` and return null for a zero baseline.

### Super Vendor · AI Business Insights · Demand forecast

- **Missing data** — A forecast with a prediction horizon. The order and selection reports only describe observed activity.
- **Exact demo** — `dashboardDemo.forecast = "Demand for electronics and fashion may rise next month."` in `src/pages/Admin/Dashboard/dashboardDemo.js`.
- **Proposed request** — `GET /wholesale/analytics/demand-forecast` with `asOf=YYYY-MM-DD`, `lookbackDays` and `horizon=nextMonth`.
- **Response shape** — `{ generatedAt: string, forecasts: Array<{ categoryId: string, direction: string, confidence: number, summary: string }> }`.
- **Calculation** — Use permitted historical completed sales and selection patterns by category, account for seasonality, and omit predictions with insufficient evidence. Keep the factual rule-based insights independent of the forecast.

## Further gaps with no demo values

Every row below uses real data with the stated limitation, omits the unavailable metric or links to an existing destination. **No hardcoded demo value or constant location applies to these rows.** All suggested operations are future options. They would require the same scope and permission checks as the existing functionality.

| Dashboard and element | Data needed and current limitation | Proposed method, path and parameters | Expected response and calculation |
| --- | --- | --- | --- |
| Super Vendor · Total, active, low and out-of-stock changes | Prior catalogue counts for the same scope. Current filters supply a snapshot. Audit movements cannot reconstruct every historical status or removal. The cards show current counts and shares. | `GET /wholesale/analytics/inventory` with `asOf`, `compareAsOf`, optional owned `shopId` | `{ current: Inventory, previous: Inventory }` where `Inventory = { total: number, active: number, low: number, out: number }`. Count distinct master IDs at each cutoff with the same stock thresholds. Return null growth when the prior count is zero. |
| Super Vendor · Adoption change and MainVendor publication status | Historical registered and published-seller counts. The directory exposes current state to Super Admin only. MainVendor sees account status. Current growth in this panel measures selections. | `GET /wholesale/analytics/adoption` with `asOf`, `compareAsOf` | `{ current: Adoption, previous: Adoption }` where `Adoption = { registered: number, published: number, pending: number }`. Count each permitted seller once at each cutoff. Compare published / registered in percentage points. Suppress unauthorized aggregates. |
| Super Vendor · Selections, trending and category performance. Reseller · Product growth | Dated adds and removals with stable IDs. Present listings omit deleted selections. Super Admin category share covers the top 20 and MainVendor sees public listings. | `GET /wholesale/analytics/selections` with `from`, `through`, `groupBy=day`, `product` or `category`, and an owned `shopId` for store metrics | `{ openingCount: number, buckets: Array<{ key: string, additions: number, removals: number, distinctShops: number }> }`. Count new listing events once and ignore edits. Retain removal history for net growth. Aggregate all eligible products before ranking. |
| Reseller · Top Selling Products, Popular Categories and recommendation ranking | Stable product and category identifiers in sales rows. Reused SKUs or renamed products can leave unmatched sales. | Enhance `POST /reports/preview` for `report_id=DROPSHIPPER_SALES` with existing dates, page and limit | `{ rows: Array<{ catalogProductId: string or null, categoryId: string or null, sku: string, product: string, net: number }>, total: number, currency: string }`. Preserve the existing report envelope. Resolve IDs from sale-time snapshots and sum variants per master product. Keep unmatched amounts. |
| Both · Stock and product notifications | Vendor price changes, dated threshold crossings and sync outcomes. Vendor notifications announce additions. The admin audit contains adjustments but lacks a complete sync event history. | `GET /wholesale/catalog-events` with `cursor`, `limit`, `types` and optional authorized `shopId` | `{ items: Array<{ id: string, type: string, productId: string or null, before: number or null, after: number or null, occurredAt: string, read: boolean }>, nextCursor: string or null }`. Emit each transition once. Restrict price visibility and keep read state per recipient. |
| Super Vendor · Manual stock sync | Refresh can fetch live stock. No manual reconciliation operation or job status is available. | If manual reconciliation is required, `POST /wholesale/central/stock-sync` with `productIds` and `idempotencyKey`, then `GET /wholesale/central/stock-sync/:jobId` | `{ jobId: string, state: string, updated: number, failed: number }`. Super Admin only. Reconcile from authoritative inventory once per request key. Announce completion only after a successful job. |
| Super Vendor · Send Notification | The existing destination `/notification/send-notifications` currently renders a heading. The catalogue feed supports reading product announcements. It has no admin broadcast action. | `POST /wholesale/central/notifications` with `audience`, `title`, `message` and optional `productId` | `{ messageId: string, recipients: number, state: string }`. Authorize Super Admin, deduplicate recipients and restrict any linked product to its permitted audience. |
| Reseller and MainVendor · Get Support / Contact Us | The existing `/support-ticket` route renders a heading. A working support form needs a ticket submission operation. | `POST /support/tickets` with `subject`, `message` and optional owned `shopId` | `{ ticketId: string, status: string, createdAt: string }`. Identify the requester from the session and allow accounts without a linked store to request help. |
