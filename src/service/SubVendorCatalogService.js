/**
 * SubVendorCatalogService.js
 *
 * Facade delegating to WholesaleCatalogService for vendor catalog operations.
 * Zero hardcoded mock data.
 */

import WholesaleCatalogService from "./WholesaleCatalogService";

export default class SubVendorCatalogService {
  /**
   * Browse Central Catalog for Sub-Vendors.
   */
  static async getCatalogProductsForSubVendor({
    shopId = 5,
    page = 1,
    limit = 12,
    search = "",
    category = "ALL",
    brand = "ALL",
    filter = "ALL",
    sortBy = "NEWEST",
  } = {}) {
    return await WholesaleCatalogService.getVendorCatalog(shopId, {
      page,
      limit,
      q: search,
      categoryId: category !== "ALL" ? category : null,
      sort: sortBy === "NEWEST" ? "newFirst" : "titleAsc",
      newOnly: filter === "NEW_SINCE_LAST_LOGIN",
    });
  }

  /**
   * Get store listings for a specific shop.
   */
  static async getMyStoreProducts({ shopId = 5, status = "ALL", search = "" } = {}) {
    const res = await WholesaleCatalogService.getVendorCatalog(shopId, {
      page: 1,
      limit: 100,
      q: search,
      publishedFilter: status,
    });
    return {
      status: 200,
      data: res.data?.items || [],
    };
  }

  /**
   * Customize and save listing.
   */
  static async addCatalogProductToMyStore({
    shopId = 5,
    catalogProductId,
    customTitle,
    customDescription,
    sellingPrice,
    publishImmediately = false,
  }) {
    return await WholesaleCatalogService.updateShopListing(shopId, catalogProductId, {
      title: customTitle,
      description: customDescription,
      sellingPrice,
      published: publishImmediately,
    });
  }

  /**
   * Toggle publish status.
   */
  static async togglePublishStatus({ storeProductId, shopId = 5, publishStatus }) {
    return await WholesaleCatalogService.updateShopListing(shopId, storeProductId, {
      published: publishStatus !== undefined ? publishStatus : true,
    });
  }

  /**
   * Get publishing audit log.
   */
  static async getAZShopPublishAuditLog() {
    const notifications = await WholesaleCatalogService.getNotifications();
    return {
      status: 200,
      data: notifications,
    };
  }
}
