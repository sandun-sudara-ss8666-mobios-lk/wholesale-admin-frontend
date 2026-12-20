import { useCallback, useState } from "react";
import { apiGet, apiPost } from "../../../api/apiManager";
import CentralCatalogService from "../../../service/CentralCatalogService";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { listSellers } from "../../../service/VendorManagementService";
import { previewReport } from "../../../service/ReportCatalogueService";
import { reportRole } from "../../../config/reportNavigation";
import { useReportQuery } from "../../Reports/reportUtils";
import { getCatalogListingStatus, CATALOG_LISTING_STATUS } from "../../../utils/catalogDateSections";
import { amount, businessDate, monthDates, offsetDate, orderOverview } from "./dashboardMetrics";

// Keep requests independent. A range change must never reset unrelated panels,
// and a late response must never be rendered for a different user or shop.
function useSection(scope, load, params = {}) {
  const key = scope ? JSON.stringify([scope, params]) : null;
  const fetch = useCallback((signal) => load(JSON.parse(key)[1], signal), [key, load]);
  return useReportQuery(key, fetch);
}

async function post(path, requestBody, signal) {
  const { data } = await apiPost({ path, requestBody, signal });
  if (!data?.data || data.status >= 400) throw new Error("Incomplete dashboard response.");
  return data.data;
}

function pageItems(items, total) {
  if (!Array.isArray(items) || !Number.isSafeInteger(total) || total < 0 || (!items.length && total)) {
    throw new Error("Incomplete page. Refresh to try again.");
  }
  return items;
}

async function reportRows({ id, start, search }, signal) {
  const result = [];
  let total, currency;
  for (let page = 1; ; page++) {
    signal.throwIfAborted();
    const response = await previewReport(
      {
        report_id: id,
        page,
        limit: 200,
        date_from: start,
        ...(search && { search }),
      },
      signal
    );
    total ??= response.total;
    currency ??= response.currency;
    if (total !== response.total || currency !== response.currency) {
      throw new Error("Report changed during loading. Refresh to try again.");
    }
    const rows = pageItems(response.rows, total);
    for (const row of rows) {
      if (id.endsWith("_ORDER_DETAILS")) {
        // Keep only the reporting fields. Discard buyer and delivery details.
        if (!row.date || !row.status) throw new Error("Incomplete order report.");
        result.push({ date: row.date, status: row.status, billed: amount(row.billed) });
      } else if (id.endsWith("_SALES")) {
        if (!row.product) throw new Error("Incomplete sales report.");
        result.push({ sku: row.sku, product: row.product, net: amount(row.net) });
      } else result.push(row);
    }
    if (result.length >= total) return { rows: result, currency };
  }
}

async function counts({ shopId }, signal) {
  const { count } = await post("/dashboard/count", { shop_id: shopId }, signal);
  return orderOverview(count.orders);
}

async function refunds({ vendorId }, signal) {
  const result = await post(
    "/refund-request/list",
    {
      vendor_id: vendorId,
      status: "PENDING",
      page: 1,
      limit: 1,
    },
    signal
  );
  return amount(result.total);
}

async function catalogTotals() {
  const { data } = await CentralCatalogService.getCatalogStats();
  return {
    total: amount(data.totalProducts),
    active: amount(data.activeProducts),
    adoptions: amount(data.totalStoreAdoptions),
  };
}

async function catalogPage({ shopId, stockStatus, sort, limit }, signal) {
  // The shop catalogue accepts the same stock filters as the master list.
  // A vendor must never call the central endpoints.
  if (shopId) {
    const { data } = await apiGet({
      path: "/wholesale/shops/" + shopId + "/catalog",
      signal,
      params: { page: 1, limit, sort, stockStatus },
    });
    return { items: pageItems(data.items, data.total), total: data.total };
  }
  const { data } = await WholesaleCatalogService.getMasterProducts({
    page: 1,
    limit,
    sort,
    stockStatus,
  });
  return { items: pageItems(data.items, data.total), total: data.total };
}

async function listedProducts({ shopId }, signal) {
  const products = [];
  for (let page = 1; ; page++) {
    signal.throwIfAborted();
    const { data } = await WholesaleCatalogService.getVendorCatalog(shopId, {
      listed: true,
      page,
      limit: 100,
    });
    products.push(...pageItems(data.items, data.total));
    if (products.length >= data.total) return products;
  }
}

async function recommendations({ shopId }, signal) {
  const available = [];
  for (let page = 1; ; page++) {
    signal.throwIfAborted();
    const { data } = await WholesaleCatalogService.getVendorCatalog(shopId, {
      page,
      limit: 40,
      sort: "newFirst",
      publishedFilter: "UNPUBLISHED",
    });
    available.push(
      ...pageItems(data.items, data.total).filter(
        (item) => getCatalogListingStatus(item) === CATALOG_LISTING_STATUS.NOT_ADDED && item.stock > 0
      )
    );
    if (available.length >= 15 || page * 40 >= data.total) return available.slice(0, 15);
  }
}

async function categories() {
  const rows = await WholesaleCatalogService.getCatalogCategories();
  return new Map(rows.map((item) => [String(item.id), item.name]));
}

// Public product rows omit category, but the public list supports category totals.
async function publicCategories(params, signal) {
  const categories = await WholesaleCatalogService.getCatalogCategories();
  const available = categories.filter((item) => item.is_products_available === "Y");
  const products = [];
  for (let i = 0; i < available.length; i += 3) {
    signal.throwIfAborted();
    const batch = await Promise.all(
      available.slice(i, i + 3).map(async (item) => {
        const result = await post(
          "/products/list",
          {
            storefront: true,
            category_id: item.id,
            sort_by: "LATEST",
            page: 1,
            limit: 1,
          },
          signal
        );
        return { category: item.name, value: amount(result.total) };
      })
    );
    products.push(...batch);
  }
  return products;
}

async function notifications() {
  return WholesaleCatalogService.getNotifications();
}

async function adoption({ admin }, signal) {
  if (admin) {
    const published = await listSellers({ page: 1, limit: 1, catalogue: "PUBLISHED" }, signal);
    return { registered: amount(published.counts.total), active: published.total };
  }
  const [registered, active, pending] = await Promise.all(
    [undefined, "ACTIVE", "INACTIVE"].map(async (status) =>
      amount((await post("/vendor/list", { page: 1, limit: 1, status }, signal)).total)
    )
  );
  return { registered, active, pending };
}

// Products are ordered by creation time and id, so stop at the first older page.
// Do not request draft listings across stores for a vendor account.
async function selections({ admin, shopId, vendorId, start }, signal) {
  const filters = admin
    ? { is_admin: "Y", status: "ALL" }
    : shopId
      ? { vendor_id: vendorId, shop_id: shopId, status: "ALL" }
      : { storefront: true };
  const rows = [];
  for (let page = 1; ; page++) {
    signal.throwIfAborted();
    const result = await post(
      "/products/list",
      {
        ...filters,
        page,
        limit: 100,
        sort_by: "LATEST",
      },
      signal
    );
    for (const product of pageItems(result.data, result.total)) {
      if (!product.created_datetime) throw new Error("Missing listing date.");
      const date = businessDate(product.created_datetime);
      if (date < start) return rows;
      if (!product.catalog_product_id || product.shop?.is_deleted) continue;
      if (shopId && Number(product.shop?.id) !== shopId) continue;
      rows.push({
        id: product.catalog_product_id,
        date,
        name: product.name,
        image: product.thumbnail,
        views: product.view_count,
        orders: product.order_count,
        stock: product.current_stock,
      });
    }
    if (page * 100 >= result.total) return rows;
  }
}

export default function useDashboardData(user, mode, range, period) {
  const [revision, setRevision] = useState(0);
  const [stockRevision, setStockRevision] = useState(0);
  const admin = mode === "admin";
  const reseller = mode === "reseller";
  const shopId = admin ? null : Number(user?.shop?.id);
  const vendorId = Number(user?.id);
  const hasShop = Number.isSafeInteger(shopId) && shopId > 0;
  const enabled = mode && Number.isSafeInteger(vendorId) && vendorId > 0 && (!reseller || hasShop);
  const today = businessDate();
  const { start, lastStart } = monthDates(today);
  const scope = enabled && [mode, vendorId, shopId, today, revision];
  const central = !reseller && scope;
  const catalog = central && (admin || hasShop) && [...central, stockRevision];
  const store = reseller && scope;
  const role = reportRole(user);
  const reports = scope && (admin ? role === "main" : hasShop && role === "drop");
  const orderStart = offsetDate(today, 1 - Math.max(range, reseller ? period * 2 : 0));
  const data = {
    orders: useSection(reports && scope, reportRows, {
      id: admin ? "MAIN_STORE_ORDER_DETAILS" : "DROPSHIPPER_ORDER_DETAILS",
      start: reseller && lastStart < orderStart ? lastStart : orderStart,
    }),
    sales: useSection(reports && store, reportRows, {
      id: "DROPSHIPPER_SALES",
      start: offsetDate(today, 1 - range),
    }),
    counts: useSection(store, counts, { shopId }),
    refunds: useSection(store, refunds, { vendorId }),
    listings: useSection(store, listedProducts, { shopId }),
    recommendations: useSection(store, recommendations, { shopId }),
    notifications: useSection(!admin && scope, notifications),
    categories: useSection((admin || reseller) && scope, categories),
    publicCategories: useSection(!admin && central, publicCategories),
    stats: useSection(admin && catalog, catalogTotals),
    low: useSection(catalog, catalogPage, { shopId, stockStatus: "LOW_STOCK", limit: 5 }),
    out: useSection(catalog, catalogPage, { shopId, stockStatus: "OUT_OF_STOCK", limit: 5 }),
    recent: useSection(catalog, catalogPage, { shopId, sort: "newFirst", limit: 5 }),
    popular: useSection(admin && catalog, catalogPage, { sort: "MOST_ADOPTED", limit: 20 }),
    adoption: useSection(central, adoption, { admin }),
    selections: useSection(
      scope,
      selections,
      reseller
        ? { shopId, vendorId, start }
        : { admin, start: offsetDate(today, 1 - Math.max(range * 2, 62)) }
    ),
    audit: useSection(admin && reports && catalog, reportRows, {
      id: "MAIN_STORE_ADJUSTMENTS_AND_AUDIT_TRAIL",
      start: offsetDate(today, -29),
      search: "Catalogue",
    }),
  };
  return {
    ...data,
    today,
    hasShop,
    enabled,
    reports: Boolean(reports),
    orders: { ...data.orders, restricted: !reports },
    sales: { ...data.sales, restricted: !reports },
    refreshing: Object.values(data).some((result) => result.loading),
    refresh: () => setRevision((value) => value + 1),
    reloadStock: () => setStockRevision((value) => value + 1),
  };
}
