import {
  categoryName,
  change,
  money,
  monthDates,
  number,
  offsetDate,
  percent,
  rankSales,
  rankSelections,
} from "./dashboardMetrics.js";

export function productsForPanels(data, range, admin, main) {
  const { categories, listings, sales, selections, today, recommendations } = data;
  const master = data.popular.data?.items || [];
  const catalog = new Map([...master, ...(data.recent.data?.items || [])].map((item) => [item.id, item]));
  const trending = rankSelections(selections.data || [], today, range).map((item) => {
    const product = catalog.get(item.id);
    return {
      ...item,
      name: product?.title || item.name,
      image: product?.images?.[0] || item.image,
      category: categoryName(product, categories.data),
    };
  });
  const popular = admin
    ? master
        .filter((item) => item.shopCount > 0)
        .map((item) => ({
          id: item.id,
          name: item.title,
          image: item.images?.[0],
          value: item.shopCount,
          category: categoryName(item, categories.data),
        }))
    : trending.slice(0, 20);
  const selling = rankSales(sales.data?.rows || [], listings.data || [], categories.data);
  const favorites = new Map();
  for (const product of selling) {
    favorites.set(product.category, (favorites.get(product.category) || 0) + product.value);
  }
  const score = (item) => favorites.get(categoryName(item, categories.data)) || 0;
  const recommended = [...(recommendations.data || [])].sort((a, b) => score(b) - score(a));
  return {
    trending,
    popular,
    selling,
    recommended,
    categories: admin ? popular : main ? data.publicCategories.data || [] : selling,
  };
}

export function selectionGrowth(data) {
  if (!data.selections.data) return null;
  const { start, lastStart, lastThrough } = monthDates(data.today);
  const recent = data.selections.data.filter((row) => row.date >= start);
  const previous = data.selections.data.filter((row) => row.date >= lastStart && row.date <= lastThrough);
  return change(recent.length, previous.length);
}

export function stockSummary(data, admin, range) {
  const stats = data.stats.data;
  let total = admin ? stats?.total : data.recent.data?.total;
  let low = data.low.data?.total;
  let out = data.out.data?.total;
  let alerts = [];
  if (!data.hasShop && !admin && data.selections.data) {
    const start = offsetDate(data.today, 1 - range);
    const items = new Map();
    for (const row of data.selections.data) {
      if (row.date >= start && row.stock != null && !items.has(row.id)) items.set(row.id, row);
    }
    total = items.size;
    alerts = [...items.values()].filter((item) => item.stock <= 20);
    out = alerts.filter((item) => item.stock === 0).length;
    low = alerts.length - out;
  }
  const active = admin ? stats?.active : total != null && out != null && out <= total ? total - out : null;
  const share = (value) => {
    const ratio = value <= total ? percent(value, total) : null;
    return ratio == null ? "—" : ratio + "% of total";
  };
  return { total, active, low, out, share, alerts };
}

export function productGrowth(data) {
  const total = data.listings.data?.length;
  const added = data.selections.data?.length;
  return added <= total ? change(total, total - added) : null;
}

export function dashboardNotices(data, admin, main, stock) {
  const items = [];
  const source = data.notifications.data || [];
  const target = (id) =>
    admin
      ? "/central-catalog/products/" + encodeURIComponent(id) + "/details"
      : data.hasShop
        ? "/catalog/browse?highlight=" + encodeURIComponent(id)
        : undefined;
  const lowStock = main
    ? [...stock.alerts, ...(data.out.data?.items || []), ...(data.low.data?.items || [])]
    : (data.listings.data || [])
        .filter((item) => item.stock != null && item.stock <= 20)
        .sort((a, b) => a.stock - b.stock);
  const news = [];
  for (const item of lowStock) {
    items.push({
      title: item.stock === 0 ? "Out of Stock" : "Low Stock Alert",
      tone: "alert",
      detail: (item.title || item.name) + " · " + number(item.stock) + " units left",
      to: target(item.id),
    });
  }
  if (data.refunds.data > 0) {
    items.push({
      title: "Pending Refunds",
      detail: number(data.refunds.data) + " awaiting review",
      tone: "alert",
      to: "/refunds/pending",
    });
  }
  for (const item of source) {
    news.push({
      title: "New Product Added",
      tone: "info",
      date: item.createdAt,
      detail: item.data?.productTitle,
      to: target(item.data?.productId),
      unreadId: item.read ? null : item.id,
    });
  }
  if (admin) {
    const products = new Map(
      [...lowStock, ...(data.popular.data?.items || []), ...(data.recent.data?.items || [])].map((item) => [
        item.id,
        item.title,
      ])
    );
    const audit = data.audit.data?.rows || [];
    const created = new Set(audit.filter((row) => row.action === "RECEIPT").map((row) => row.entity));
    for (const row of audit) {
      const price = row.action === "PRICE";
      if (!price && row.action !== "ADJUSTMENT") continue;
      if (price && created.has(row.entity) && Number(row.before) === 0) continue;
      const format = (value) => (price ? money(Number(value)) : number(Number(value)) + " units");
      news.push({
        title: price ? "Price Updated" : "Stock Updated",
        tone: "success",
        date: row.date + "T" + row.time + "+05:30",
        detail:
          (products.get(row.entity) || "Catalogue product") +
          " · " +
          format(row.before) +
          " → " +
          format(row.after),
        to: target(row.entity),
      });
    }
    for (const item of data.recent.data?.items || []) {
      news.push({
        title: "New Product Added",
        tone: "info",
        date: item.createdAt,
        detail: item.title,
        to: target(item.id),
      });
    }
  }
  news.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  // Show both current alerts and dated events, even with a deep stock backlog.
  const sources = {
    notifications: data.notifications,
    stock: data.listings,
    refunds: data.refunds,
    "low stock": data.low,
    "out of stock": data.out,
    catalogue: data.recent,
    updates: data.audit,
  };
  return {
    items: [...items.slice(0, 1), ...news.slice(0, 2), ...items.slice(1), ...news.slice(2)],
    loading: Object.values(sources).some((result) => result.loading),
    errors: Object.keys(sources).filter((key) => sources[key].error),
    unread: source.filter((item) => !item.read).length,
  };
}

export function insightLines(data, top, admin, stock, range) {
  const lines = [];
  if (top) lines.push(top.name + " leads with " + number(top.value) + " selections in " + range + " days.");
  const start = offsetDate(data.today, 1 - range);
  const viewed = (data.selections.data || []).filter((row) => row.date >= start && row.views > 0);
  const mean = viewed.length ? viewed.reduce((sum, row) => sum + Number(row.views), 0) / viewed.length : 0;
  const overlooked = viewed.filter((row) => row.views > mean && row.orders === 0);
  if (overlooked.length)
    lines.push(number(overlooked.length) + " listings have above-average views but no orders.");
  if (stock.low > 0) lines.push(number(stock.low) + " products have 20 units or fewer left.");
  const adoption = data.adoption.data;
  if (admin && adoption)
    lines.push(number(adoption.registered - adoption.active) + " resellers have yet to publish a product.");
  if (stock.out > 0) lines.push(number(stock.out) + " products are out of stock.");
  return lines.slice(0, 3);
}
