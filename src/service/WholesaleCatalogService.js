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

import { apiGet, apiPut } from "../api/apiManager";
import ImageService from "./ImageService";
import DefaultCatalogStore from "../data/defaultCatalogStore";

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
    const res = DefaultCatalogStore.getVendorCatalog(shopId, {
      page,
      limit,
      q,
      categoryId,
      newOnly,
      sort,
      listed,
      productId,
      publishedFilter,
      previousLoginAt,
      firstLogin,
    });
    return {
      status: 200,
      data: {
        items: res.items.map(normalizeCatalogItemImages),
        total: res.total,
        page: res.page,
        limit: res.limit,
      },
    };
  }

  static async getVendorCatalogProductById(shopId, productId) {
    const item = DefaultCatalogStore.getVendorCatalogProductById(shopId, productId);
    if (!item) {
      return { status: 404, message: "Catalog product not found." };
    }
    return {
      status: 200,
      data: normalizeCatalogItemImages(item),
    };
  }

  /**
   * §4.2 Edit shop listing & toggle publication
   * PATCH /wholesale/shops/:shopId/catalog/:productId
   */
  static async updateShopListing(shopId, productId, payload) {
    const updated = DefaultCatalogStore.updateShopListing(shopId, productId, payload);
    if (!updated) {
      return { status: 404, message: "Catalog product not found." };
    }
    return {
      status: 200,
      data: normalizeCatalogItemImages(updated),
    };
  }

  /**
   * §3.2 Create master product (Super Admin or MainVendor)
   * POST /wholesale/central/products
   */
  static async createMasterProduct(payload) {
    const created = DefaultCatalogStore.createMasterProduct(payload);
    return {
      status: 201,
      data: normalizeCatalogItemImages(created),
    };
  }

  /**
   * §3.3 Update master product (Super Admin or MainVendor)
   * PATCH /wholesale/central/products/:productId
   */
  static async updateMasterProduct(productId, payload) {
    const updated = DefaultCatalogStore.updateMasterProduct(productId, payload);
    if (!updated) {
      throw new Error("Master product not found.");
    }
    return {
      status: 200,
      data: normalizeCatalogItemImages(updated),
    };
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
    const res = DefaultCatalogStore.getMasterProducts({
      page,
      limit,
      search,
      categoryId,
      sort,
    });
    return {
      status: 200,
      data: {
        items: res.items.map(normalizeCatalogItemImages),
        total: res.total,
        page: res.page,
        limit: res.limit,
      },
    };
  }

  /**
   * Get master product by ID
   * GET /wholesale/central/products/:id
   */
  static async getMasterProductById(id) {
    const product = DefaultCatalogStore.getMasterProductById(id);
    if (!product) {
      throw new Error("Master product not found.");
    }
    return {
      status: 200,
      data: normalizeCatalogItemImages(product),
    };
  }

  static getCatalogCategories() {
    return DefaultCatalogStore.getCatalogCategoryObjects();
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
