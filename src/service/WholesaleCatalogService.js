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
    previousLoginAt = null,
    firstLogin = false,
  } = {}) {
    const params = new URLSearchParams();
    if (page) params.append("page", page.toString());
    if (limit) params.append("limit", limit.toString());
    if (q) params.append("q", q);
    if (categoryId && categoryId !== "ALL") params.append("categoryId", categoryId.toString());
    if (productId) params.append("productId", productId);
    if (listed) params.append("listed", "true");
    if (newOnly) params.append("newOnly", "true");
    if (sort) params.append("sort", sort);
    if (publishedFilter && publishedFilter !== "ALL") {
      params.append("published", publishedFilter === "PUBLISHED" ? "true" : "false");
    }

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const res = await apiGet({ path: `/wholesale/shops/${shopId}/catalog${queryString}` });

    if (res && (res.status === 200 || res.status === 201)) {
      const rawItems = res.data?.items || (Array.isArray(res.data) ? res.data : []);
      const items = rawItems.map(normalizeCatalogItemImages);
      const total = res.data?.total !== undefined ? res.data.total : items.length;
      return {
        status: 200,
        data: {
          items,
          total,
          page: Number(page),
          limit: Number(limit),
        },
      };
    }

    return {
      status: 200,
      data: {
        items: [],
        total: 0,
        page: Number(page),
        limit: Number(limit),
      },
    };
  }

  /**
   * §4.2 Edit shop listing & toggle publication
   * PATCH /wholesale/shops/:shopId/catalog/:productId
   */
  static async updateShopListing(shopId, productId, payload) {
    const res = await apiPatch({
      path: `/wholesale/shops/${shopId}/catalog/${productId}`,
      requestBody: payload,
    });
    return res;
  }

  /**
   * §3.2 Create master product (Super Admin or MainVendor)
   * POST /wholesale/central/products
   */
  static async createMasterProduct(payload) {
    const res = await apiPost({
      path: "/wholesale/central/products",
      requestBody: payload,
    });
    return res;
  }

  /**
   * §3.3 Update master product (Super Admin or MainVendor)
   * PATCH /wholesale/central/products/:productId
   */
  static async updateMasterProduct(productId, payload) {
    const res = await apiPatch({
      path: `/wholesale/central/products/${productId}`,
      requestBody: payload,
    });
    return res;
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
    sort = "newFirst",
  } = {}) {
    const params = new URLSearchParams();
    if (page) params.append("page", page.toString());
    if (limit) params.append("limit", limit.toString());
    if (search) params.append("search", search);
    if (categoryId && categoryId !== "ALL") params.append("categoryId", categoryId.toString());
    if (sort) params.append("sort", sort);

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const res = await apiGet({ path: `/wholesale/central/products${queryString}` });

    if (res && (res.status === 200 || res.status === 201)) {
      const rawItems = res.data?.items || res.data?.products || (Array.isArray(res.data) ? res.data : []);
      const items = rawItems.map(normalizeCatalogItemImages);
      const total = res.data?.total !== undefined ? res.data.total : items.length;
      return {
        status: 200,
        data: {
          items,
          total,
          page: Number(page),
          limit: Number(limit),
        },
      };
    }

    return {
      status: 200,
      data: {
        items: [],
        total: 0,
        page: Number(page),
        limit: Number(limit),
      },
    };
  }

  /**
   * Get master product by ID
   * GET /wholesale/central/products/:id
   */
  static async getMasterProductById(id) {
    const res = await apiGet({ path: `/wholesale/central/products/${id}` });
    return res;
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
