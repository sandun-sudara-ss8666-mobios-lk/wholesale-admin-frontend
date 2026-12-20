import assert from "node:assert/strict";
import test from "node:test";
import {
  amount,
  businessDate,
  categoryShares,
  change,
  compareOrders,
  monthDates,
  offsetDate,
  orderOverview,
  rankSales,
  rankSelections,
  storeUrl,
  trendRows,
} from "../src/pages/Admin/Dashboard/dashboardMetrics.js";
import {
  dashboardNotices,
  selectionGrowth,
  stockSummary,
} from "../src/pages/Admin/Dashboard/dashboardContent.js";

test("Colombo business days cover year rollover and short comparison months", () => {
  assert.equal(businessDate("2025-12-31T18:29:59Z"), "2025-12-31");
  assert.equal(businessDate("2025-12-31T18:30:00Z"), "2026-01-01");
  assert.equal(monthDates("2024-03-31").lastThrough, "2024-02-29");
  assert.equal(monthDates("2025-01-11").lastStart, "2024-12-01");
});

test("sales count only fulfilled orders and compare equivalent periods", () => {
  const orders = [
    { date: "2025-12-20", billed: 600, status: "DELIVERED" },
    { date: "2025-12-19", billed: 900, status: "HAND_OVER" },
    { date: "2025-12-12", billed: 550, status: "RETURNED" },
    { date: "2025-11-20", billed: 1000, status: "DELIVERED" },
    { date: "2025-11-21", billed: 1000, status: "DELIVERED" },
  ];
  assert.deepEqual(compareOrders(orders, "2025-12-20"), {
    sales: 1500,
    count: 3,
    rate: 67,
    salesGrowth: 50,
    orderGrowth: 200,
    rateChange: -33,
  });
  const week = compareOrders(orders, "2025-12-20", 7);
  assert.equal(week.rate, 100);
  assert.equal(week.orderGrowth, 100);
  assert.equal(week.salesGrowth, null);
  assert.equal(compareOrders([], "2025-12-20").rate, null);
  assert.equal(change(1, 0), null);
  assert.throws(() => amount(null));
  assert.throws(() => amount("bad"));
});

test("in-progress orders exclude failed, cancelled and returned orders", () => {
  assert.deepEqual(
    orderOverview({
      totalOrderCount: "55",
      completedCount: "40",
      pendingCount: "1",
      confirmedCount: "2",
      packagingCount: "3",
      outOfDeliveryCount: "1",
      deliveryNotCompleteCount: "2",
      canceledCount: "1",
      returnCount: "4",
      failedToDeliverCount: "1",
    }),
    { total: 55, delivered: 40, inProgress: 9 }
  );
});

test("all chart ranges include both end dates, retain zero days and exclude older data", () => {
  const today = "2026-01-01";
  for (const days of [7, 30, 90, 365]) {
    const dates = [offsetDate(today, -days), offsetDate(today, 1 - days), today];
    const points = trendRows(
      today,
      days,
      dates.map((date) => ({ date, billed: 50, status: "DELIVERED" })),
      dates.map((date) => ({ date }))
    );
    assert.equal(
      points.reduce((sum, row) => sum + row.sales, 0),
      100
    );
    assert.equal(
      points.reduce((sum, row) => sum + row.selected, 0),
      2
    );
    assert.ok(points.some((point) => point.orders === 0));
  }
});

test("selections combine renamed products by master id and compare prior activity", () => {
  const rows = [
    { id: "one", name: "A", date: "2026-02-03" },
    { id: "one", name: "B", date: "2026-02-01" },
    { id: "one", name: "C", date: "2026-01-23" },
    { id: "two", date: "2026-01-02" },
  ];
  const ranked = rankSelections(rows, "2026-02-03", 7);
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].value, 2);
  assert.equal(ranked[0].previous, 1);
  assert.equal(selectionGrowth({ selections: { data: rows }, today: "2026-02-03" }), 100);
});

test("rankings use all positive net sales, combine variants and retain unmatched rows", () => {
  const items = rankSales(
    [
      { product: "Hat / L", sku: "A", net: 50 },
      { product: "Hat / S", sku: "B", net: 30 },
      { product: "Unlisted", sku: "X", net: 20 },
      { product: "Returned", sku: "Y", net: 0 },
    ],
    [{ id: "hat", title: "Hat", images: ["hat.jpg"], categoryId: 1 }],
    new Map([["1", "Clothes"]])
  );
  assert.equal(items.length, 2);
  assert.equal(items[0].share, 80);
  assert.equal(items[0].image, "hat.jpg");
  assert.deepEqual(
    categoryShares(items).map((item) => item.name),
    ["Clothes", "Unclassified"]
  );
  assert.deepEqual(rankSales([], [], new Map()), []);
});

test("restricted inventory deduplicates current public products without fabricating missing stock", () => {
  const data = {
    today: "2026-01-10",
    hasShop: false,
    stats: {},
    low: {},
    out: {},
    recent: {},
    selections: {
      data: [0, 20, 21].flatMap((stock, id) => Array(2).fill({ date: "2026-01-10", id, stock })),
    },
  };
  const { total, low, out, active } = stockSummary(data, false, 7);
  assert.deepEqual([total, low, out, active], [3, 1, 1, 2]);
  assert.equal(stockSummary(data, true, 7).total, undefined);
  data.selections = { error: "Failed" };
  assert.equal(stockSummary(data, false, 7).total, undefined);
});

test("notification failures are visible alongside successful sources, with no sample padding", () => {
  const data = {
    notifications: { error: "Failed" },
    refunds: { data: 2 },
    listings: { data: [] },
    out: {},
    low: {},
    recent: {},
    audit: {},
  };
  const result = dashboardNotices(data, false, false, { alerts: [] });
  assert.deepEqual(result.errors, ["notifications"]);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].to, "/refunds/pending");
});

test("sharing builds a store subdomain and never shares the platform home on missing input", () => {
  assert.equal(storeUrl("https://shop.example/", "my-shop"), "https://my-shop.shop.example");
  assert.equal(storeUrl("https://shop.example/", null), "");
  assert.equal(storeUrl("https://shop.example/", "wrong/path"), "");
  assert.equal(storeUrl("invalid", "shop"), "");
});
