// Report dates and the catalogue use the Sri Lankan business day.
const day = 86400000;
const dateLabels = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});

export function businessDate(value = Date.now()) {
  return new Date(new Date(value).getTime() + 19800000).toISOString().slice(0, 10);
}

export function offsetDate(date, days) {
  return new Date(Date.parse(date) + days * day).toISOString().slice(0, 10);
}

export function monthDates(today) {
  const start = today.slice(0, 8) + "01";
  const lastEnd = offsetDate(start, -1);
  const lastStart = lastEnd.slice(0, 8) + "01";
  const sameDay = lastStart.slice(0, 8) + today.slice(-2);
  const lastThrough = lastEnd < sameDay ? lastEnd : sameDay;
  return { start, lastStart, lastThrough };
}

export function amount(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) {
    throw new Error("A dashboard value was missing.");
  }
  return Number(value);
}

export function change(current, previous) {
  if (current == null || previous == null || !previous) return null;
  return Math.round((100 * (current - previous)) / previous);
}

export function percent(value, total) {
  return value != null && total > 0 ? Math.round((100 * value) / total) : null;
}

export const number = (value) => (value == null ? "—" : value.toLocaleString("en-US"));
export const money = (value, currency = "LKR") =>
  value == null
    ? "—"
    : (currency === "LKR" ? "Rs. " : currency + " ") +
      value.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function storeUrl(base, slug) {
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(slug || "")) return "";
  try {
    const url = new URL(base);
    if (["http:", "https:"].includes(url.protocol)) return url.protocol + "//" + slug + "." + url.host;
  } catch {
    /* No storefront configured. */
  }
  return "";
}

// Each report row represents one order, even when it contains multiple items.
export function orderTotals(orders, from, through) {
  let count = 0,
    sales = 0,
    delivered = 0;
  for (const row of orders) {
    if (row.date < from || row.date > through) continue;
    count += 1;
    if (row.status === "DELIVERED" || row.status === "HAND_OVER") {
      sales += row.billed;
      delivered += 1;
    }
  }
  return { count, sales, rate: percent(delivered, count) };
}

export function compareOrders(orders, today, days = 0) {
  if (!orders) return {};
  const { start, lastStart, lastThrough } = monthDates(today);
  const current = orderTotals(orders, days ? offsetDate(today, 1 - days) : start, today);
  const previous = days
    ? orderTotals(orders, offsetDate(today, 1 - 2 * days), offsetDate(today, -days))
    : orderTotals(orders, lastStart, lastThrough);
  return {
    ...current,
    salesGrowth: change(current.sales, previous.sales),
    orderGrowth: change(current.count, previous.count),
    rateChange: current.rate != null && previous.rate != null ? current.rate - previous.rate : null,
  };
}

export function trendRows(today, days, orders, selections) {
  const start = offsetDate(today, 1 - days);
  const buckets = new Map();
  const byDay = new Map();
  for (let i = 0; i < days; i++) {
    const date = offsetDate(start, i);
    const key = days === 365 ? date.slice(0, 7) : days === 90 ? Math.floor(i / 7) : date;
    if (!buckets.has(key)) {
      buckets.set(key, {
        date,
        label: days === 365 ? key : dateLabels.format(new Date(date)),
        sales: 0,
        orders: 0,
        selected: 0,
      });
    }
    byDay.set(date, buckets.get(key));
  }
  for (const order of orders || []) {
    const bucket = byDay.get(order.date);
    if (!bucket) continue;
    bucket.orders++;
    if (["DELIVERED", "HAND_OVER"].includes(order.status)) bucket.sales += order.billed;
  }
  for (const row of selections || []) {
    const bucket = byDay.get(row.date);
    if (bucket) bucket.selected++;
  }
  return [...buckets.values()];
}

export function rankSelections(rows, today, days) {
  const start = offsetDate(today, 1 - days);
  const previous = offsetDate(start, -days);
  const products = new Map();
  for (const row of rows) {
    if (row.date < previous || row.date > today) continue;
    const item = products.get(row.id) || { ...row, value: 0, previous: 0 };
    if (row.date >= start) item.value++;
    else item.previous++;
    products.set(row.id, item);
  }
  return [...products.values()].filter((item) => item.value).sort((a, b) => b.value - a.value);
}

export function categoryShares(products) {
  const totals = new Map();
  for (const { category, value } of products) {
    if (value > 0) totals.set(category, (totals.get(category) || 0) + value);
  }
  const ranked = [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const total = ranked.reduce((sum, row) => sum + row.value, 0);
  if (ranked.length > 4) {
    const tail = ranked.splice(3);
    ranked.push({ name: "Other", value: tail.reduce((sum, row) => sum + row.value, 0) });
  }
  return ranked.map((row) => ({ ...row, share: percent(row.value, total) }));
}

export function categoryName(product, categories) {
  return (
    product?.details?.category?.label ||
    categories?.get(String(product?.categoryId)) ||
    (product?.categoryId ? "Category " + product.categoryId : "Unclassified")
  );
}

// Sales are grouped by SKU and variant. Never attach an image/category on an ambiguous match.
export function rankSales(sales, listings, categories) {
  const index = new Map();
  function add(key, product) {
    if (key && index.get(key) !== product) index.set(key, index.has(key) ? null : product);
  }
  for (const item of listings) {
    add(item.details?.productSKU, item);
    add(item.id, item);
    add(item.listingId, item);
    add(item.title, item);
  }
  const products = new Map();
  for (const row of sales) {
    const match = index.get(row.sku) || index.get(row.product) || index.get(row.product.split(" / ")[0]);
    const id = match?.id || JSON.stringify([row.sku, row.product]);
    const item = products.get(id) || {
      id,
      name: match?.title || row.product,
      image: match?.images?.[0],
      category: categoryName(match, categories),
      value: 0,
    };
    item.value += row.net;
    products.set(id, item);
  }
  const ranked = [...products.values()].filter((row) => row.value > 0).sort((a, b) => b.value - a.value);
  const total = ranked.reduce((sum, row) => sum + row.value, 0);
  return ranked.map((row) => ({ ...row, share: percent(row.value, total) }));
}

export function orderOverview(orders) {
  const progress = [
    "pendingCount",
    "confirmedCount",
    "packagingCount",
    "outOfDeliveryCount",
    "deliveryNotCompleteCount",
  ];
  return {
    total: amount(orders.totalOrderCount),
    delivered: amount(orders.completedCount),
    inProgress: progress.reduce((total, key) => total + amount(orders[key]), 0),
  };
}
