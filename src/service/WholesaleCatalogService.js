/**
 * WholesaleCatalogService.js
 *
 * Direct integration service for the Wholesale Management API Contract.
 * Connects directly to live /api/v1/wholesale/... endpoints:
 * - GET /wholesale/shops/:shopId/catalog
 * - PATCH /wholesale/shops/:shopId/catalog/:productId
 * - POST /wholesale/central/products
 * - PATCH /wholesale/central/products/:productId
 * - GET /wholesale/central/products
 * - GET /wholesale/central/products/:id
 * - GET /wholesale/notifications
 * - PUT /wholesale/notifications/:id/read
 */

import { apiGet, apiPatch, apiPost, apiPut } from "../api/apiManager";
import ImageService from "./ImageService";

function normalizeCatalogItemImages(item) {
  if (!item || typeof item !== "object") return item;
  return {
    ...item,
    images: Array.isArray(item.images)
      ? item.images.map((img) => ImageService.getImage({ name: img, type: "brand" })).filter(Boolean)
      : item.images,
    variants: Array.isArray(item.variants)
      ? item.variants.map((v) => ({
          ...v,
          image: v.image ? ImageService.getImage({ name: v.image, type: "brand" }) : v.image,
        }))
      : item.variants,
  };
}

export default class WholesaleCatalogService {
  /**
   * §4.1 List catalog products for vendor's shop
   * GET /wholesale/shops/:shopId/catalog
   */
  static async getVendorCatalog(shopId, {
    page = 1,
    limit = 24,
    q = "",
    categoryId = null,
    newOnly = false,
    sort = "newFirst",
    listed = false,
    productId = null,
    publishedFilter = "ALL", // ALL | PUBLISHED | UNPUBLISHED
  } = {}) {
    const params = new URLSearchParams({ page, limit, sort });
    if (q) params.set("q", q);
    if (categoryId && categoryId !== "ALL") params.set("categoryId", categoryId);
    if (newOnly) params.set("newOnly", "true");
    if (listed) params.set("listed", "true");
    if (productId) params.set("productId", productId);
    if (publishedFilter === "PUBLISHED" || publishedFilter === "UNPUBLISHED") {
      params.set("published", String(publishedFilter === "PUBLISHED"));
    }
    const res = await apiGet({ path: `/wholesale/shops/${shopId}/catalog?${params}` });
    return {
      ...res,
      data: {
        items: res.data.items.map(normalizeCatalogItemImages),
        total: res.data.total,
        page: Number(page),
        limit: Number(limit),
      },
    };
  }

  static async getVendorCatalogProductById(shopId, productId) {
    return apiGet({ path: `/wholesale/shops/${shopId}/catalog/${encodeURIComponent(productId)}` });
  }

  /**
   * §4.2 Edit shop listing & toggle publication
   * PATCH /wholesale/shops/:shopId/catalog/:productId
   */
  static async updateShopListing(shopId, productId, payload) {
    return apiPatch({
      path: `/wholesale/shops/${shopId}/catalog/${encodeURIComponent(productId)}`,
      requestBody: payload,
    });
  }

  /**
   * §3.2 Create master product (Super Admin or MainVendor)
   * POST /wholesale/central/products
   */
  static async createMasterProduct(payload) {
    return apiPost({ path: "/wholesale/central/products", requestBody: payload });
  }

  /**
   * Import a product batch; the API returns per-row successes and failures.
   * POST /wholesale/central/products/bulk
   */
  static async createMasterProducts(products) {
    return apiPost({
      path: "/wholesale/central/products/bulk",
      requestBody: { products },
    });
  }

  /**
   * §3.3 Update master product (Super Admin or MainVendor)
   * PATCH /wholesale/central/products/:productId
   */
  static async updateMasterProduct(productId, payload) {
    return apiPatch({
      path: `/wholesale/central/products/${encodeURIComponent(productId)}`,
      requestBody: payload,
    });
  }

  /**
   * §3.1 List master products for Central Catalog (Super Admin & MainVendor)
   * GET /wholesale/central/products
   */
  static async getMasterProducts({
    page = 1,
    limit = 20,
    search = "",
    categoryId = null,
    stockStatus = "ALL",
    status = "ALL",
    sort = "newFirst",
  } = {}) {
    const params = new URLSearchParams({ page, limit, sort });
    if (search) params.set("search", search);
    if (categoryId && categoryId !== "ALL") params.set("categoryId", categoryId);
    if (stockStatus !== "ALL") params.set("stockStatus", stockStatus);
    if (status !== "ALL") params.set("status", status);
    return apiGet({ path: `/wholesale/central/products?${params}` });
  }

  /**
   * Get master product by ID
   * GET /wholesale/central/products/:id
   */
  static async getMasterProductById(id) {
    return apiGet({ path: `/wholesale/central/products/${encodeURIComponent(id)}` });
  }

  static async getCatalogCategories() {
    const res = await apiPost({ path: "/categories/list", requestBody: {} });
    return res.data.data;
  }

  /**
   * §6.1 List notifications
   * GET /wholesale/notifications
   */
  static async getNotifications() {
    const res = await apiGet({ path: "/wholesale/notifications" });
    if (res && (res.status === 200 || res.status === 201)) {
      if (Array.isArray(res.data)) return res.data;
      if (Array.isArray(res.data?.items)) return res.data.items;
      if (Array.isArray(res.data?.notifications)) return res.data.notifications;
    }
    return [];
  }

  /**
   * §6.2 Mark notification read
   * PUT /wholesale/notifications/:id/read
   */
  static async markNotificationRead(id) {
    const res = await apiPut({ path: `/wholesale/notifications/${id}/read` });
    return res;
  }
}
