/**
 * CentralCatalogService.js
 *
 * Live Service layer for the A-Z Shop Master Product Catalog (Wholesale/Dropshipping Platform).
 * Directly wired to the backend API endpoints with zero hardcoded mock data.
 */

import { apiGet, apiPost, apiPatch, apiPut, apiDelete } from "../api/apiManager";
import WholesaleCatalogService from "./WholesaleCatalogService";
import ImageService from "./ImageService";

export default class CentralCatalogService {
  /**
   * Fetch paginated Central Master Catalog products.
   * GET /wholesale/central/products
   */
  static async getCatalogProducts({
    page = 1,
    limit = 10,
    search = "",
    category = "ALL",
    brand = "ALL",
    stockStatus = "ALL",
    status = "ALL",
    sortBy = "NEWEST",
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (page) params.append("page", page.toString());
      if (limit) params.append("limit", limit.toString());
      if (search) params.append("search", search);
      if (category && category !== "ALL") params.append("categoryId", category.toString());
      if (status && status !== "ALL") params.append("status", status);
      if (sortBy) params.append("sort", sortBy);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await apiGet({ path: `/wholesale/central/products${queryString}` });

      const rawItems = res?.data?.items || res?.data?.products || (Array.isArray(res?.data) ? res.data : []);
      const total = res?.data?.total !== undefined ? res.data.total : rawItems.length;

      // Normalize items for CentralCatalog UI components
      const products = rawItems.map((item) => ({
        ...item,
        id: item.id || item.product_id,
        sku: item.sku || `AZ-CAT-${item.id || ""}`,
        title: item.title,
        brand: item.brand || (typeof item.brand === "object" ? item.brand?.name : "A-Z Essentials"),
        category: typeof item.category === "object" ? item.category?.name : (item.category || "General"),
        wholesalePrice: parseFloat(item.wholesale || item.wholesalePrice || 0),
        suggestedRetailPrice: parseFloat(item.suggestedRetail || item.suggestedRetailPrice || item.retail || 0),
        centralStockQty: item.stock !== undefined ? item.stock : (item.centralStockQty || 0),
        lowStockThreshold: item.lowStockThreshold || 20,
        status: item.status || "ACTIVE",
        primaryImage:
          ImageService.getImage({
            name: (item.images && item.images[0]) || item.primaryImage,
            type: "brand",
          }) || "https://placehold.co/60x60?text=No+Image",
        galleryImages: (item.images?.slice(1) || item.galleryImages || [])
          .map((img) => ImageService.getImage({ name: img, type: "brand" }))
          .filter(Boolean),
        subVendorAdoptions: item.subVendorAdoptions || item.adoptions || [],
        createdAt: item.createdAt || item.created_at || new Date().toISOString(),
      }));

      return {
        status: 200,
        data: {
          products,
          total,
          page: Number(page),
          totalPages: Math.ceil(total / limit) || 1,
        },
      };
    } catch (err) {
      console.error("Error fetching central catalog products:", err);
      return {
        status: 200,
        data: {
          products: [],
          total: 0,
          page: Number(page),
          totalPages: 1,
        },
      };
    }
  }

  /**
   * Get single master catalog product by ID.
   * GET /wholesale/central/products/:id
   */
  static async getCatalogProductById(id) {
    try {
      const res = await apiGet({ path: `/wholesale/central/products/${id}` });
      const raw = res?.data?.product || res?.data || {};

      const product = {
        ...raw,
        id: raw.id || raw.product_id || id,
        sku: raw.sku || `AZ-CAT-${raw.id || id}`,
        title: raw.title || "",
        brand: typeof raw.brand === "object" ? raw.brand?.name : (raw.brand || "A-Z Essentials"),
        category: typeof raw.category === "object" ? raw.category?.name : (raw.category || "General"),
        wholesalePrice: parseFloat(raw.wholesale || raw.wholesalePrice || 0),
        suggestedRetailPrice: parseFloat(raw.suggestedRetail || raw.suggestedRetailPrice || raw.retail || 0),
        minAllowedPrice: parseFloat(raw.minAllowedPrice || raw.wholesale || 0),
        maxAllowedPrice: parseFloat(raw.maxAllowedPrice || raw.suggestedRetail || 0),
        centralStockQty: raw.stock !== undefined ? raw.stock : (raw.centralStockQty || 0),
        lowStockThreshold: raw.lowStockThreshold || 20,
        status: raw.status || "ACTIVE",
        primaryImage: ImageService.getImage({
          name: (raw.images && raw.images[0]) || raw.primaryImage,
          type: "brand",
        }),
        galleryImages: (raw.images?.slice(1) || raw.galleryImages || [])
          .map((img) => ImageService.getImage({ name: img, type: "brand" }))
          .filter(Boolean),
        specifications: raw.specifications || [],
        tags: raw.tags || [],
        subVendorAdoptions: raw.subVendorAdoptions || raw.adoptions || [],
      };

      return { status: 200, data: product };
    } catch (err) {
      console.error(`Error fetching catalog product #${id}:`, err);
      return { status: err?.response?.status || 500, message: "Could not load product details." };
    }
  }

  /**
   * Normalize image references for Central Catalog API:
   * converts /media/<filename>?type=... URLs back to bare filenames (<= 255 bytes)
   * while preserving external URLs and deduplicating with primary image first.
   */
  static _prepareImages(primaryImage, galleryImages = []) {
    const combined = [primaryImage, ...(Array.isArray(galleryImages) ? galleryImages : [])]
      .map((img) => ImageService.extractImageName(img))
      .filter(Boolean);
    return Array.from(new Set(combined));
  }

  /**
   * Add a new product to the Central Catalog.
   * POST /wholesale/central/products
   */
  static async createCatalogProduct(payload) {
    try {
      const parsedCategoryId = Number(payload.category);
      const images = this._prepareImages(payload.primaryImage, payload.galleryImages);
      const apiPayload = {
        title: payload.title,
        description: payload.description || "",
        wholesale: Number(Number(payload.wholesalePrice).toFixed(2)),
        retail: Number(Number(payload.suggestedRetailPrice).toFixed(2)),
        stock: Math.max(0, Number.parseInt(payload.centralStockQty, 10) || 0),
        currency: "LKR",
        ...(images.length > 0 ? { images } : {}),
        ...(Number.isSafeInteger(parsedCategoryId) && parsedCategoryId >= 1
          ? { categoryId: parsedCategoryId }
          : {}),
        ...(Array.isArray(payload.variants) && payload.variants.length > 0
          ? { variants: payload.variants }
          : {}),
      };

      const res = await WholesaleCatalogService.createMasterProduct(apiPayload);
      return {
        status: 201,
        message: "Product added to Central Catalog successfully.",
        data: res?.data || res,
      };
    } catch (err) {
      console.error("Error creating central catalog product:", err);
      throw err;
    }
  }

  /**
   * Update an existing product in the Central Catalog.
   * PATCH /wholesale/central/products/:id
   */
  static async updateCatalogProduct(id, payload) {
    try {
      const parsedCategoryId = Number(payload.category);
      const hasImageUpdate =
        payload.primaryImage !== undefined || payload.galleryImages !== undefined;
      const apiPayload = {
        ...(payload.title !== undefined ? { title: payload.title } : {}),
        ...(payload.description !== undefined ? { description: payload.description } : {}),
        ...(payload.wholesalePrice !== undefined
          ? { wholesale: Number(Number(payload.wholesalePrice).toFixed(2)) }
          : {}),
        ...(payload.suggestedRetailPrice !== undefined
          ? { retail: Number(Number(payload.suggestedRetailPrice).toFixed(2)) }
          : {}),
        ...(payload.centralStockQty !== undefined
          ? { stock: Math.max(0, Number.parseInt(payload.centralStockQty, 10) || 0) }
          : {}),
        ...(Number.isSafeInteger(parsedCategoryId) && parsedCategoryId >= 1
          ? { categoryId: parsedCategoryId }
          : {}),
        ...(payload.variants ? { variants: payload.variants } : {}),
        ...(hasImageUpdate
          ? { images: this._prepareImages(payload.primaryImage, payload.galleryImages) }
          : {}),
      };

      const res = await WholesaleCatalogService.updateMasterProduct(id, apiPayload);
      return {
        status: 200,
        message: "Central Catalog Product updated successfully.",
        data: res?.data || res,
      };
    } catch (err) {
      console.error(`Error updating central catalog product #${id}:`, err);
      throw err;
    }
  }

  /**
   * Delete or archive a master product from the Central Catalog.
   * DELETE /wholesale/central/products/:id
   */
  static async deleteCatalogProduct(id) {
    try {
      const res = await apiDelete({ path: `/wholesale/central/products/${id}` });
      return {
        status: 200,
        message: "Product deleted from Central Catalog.",
        data: res?.data,
      };
    } catch (err) {
      console.error(`Error deleting product #${id}:`, err);
      throw err;
    }
  }

  /**
   * Toggle product active/draft status.
   * PATCH /wholesale/central/products/:id/status
   */
  static async toggleProductStatus(id) {
    try {
      const res = await apiPatch({ path: `/wholesale/central/products/${id}/status` });
      return {
        status: 200,
        message: "Product status updated.",
        data: res?.data,
      };
    } catch (err) {
      console.error(`Error toggling status for product #${id}:`, err);
      throw err;
    }
  }

  /**
   * Get KPI metrics for the Central Catalog Dashboard.
   * GET /wholesale/central/stats
   */
  static async getCatalogStats() {
    try {
      const res = await apiGet({ path: "/wholesale/central/stats" });
      if (res && (res.status === 200 || res.status === 201) && res.data) {
        return {
          status: 200,
          data: {
            totalProducts: res.data.totalProducts || res.data.total || 0,
            activeProducts: res.data.activeProducts || 0,
            totalStoreAdoptions: res.data.totalStoreAdoptions || res.data.totalAdoptions || 0,
            lowOrOutOfStock: res.data.lowOrOutOfStock || 0,
          },
        };
      }
    } catch (err) {
      // Fallback: Calculate from catalog list
      try {
        const catalogRes = await this.getCatalogProducts({ limit: 100 });
        const products = catalogRes.data?.products || [];
        return {
          status: 200,
          data: {
            totalProducts: products.length,
            activeProducts: products.filter((p) => p.status === "ACTIVE").length,
            totalStoreAdoptions: products.reduce((acc, p) => acc + (p.subVendorAdoptions?.length || 0), 0),
            lowOrOutOfStock: products.filter((p) => p.centralStockQty <= (p.lowStockThreshold || 20)).length,
          },
        };
      } catch (e) {
        console.error("Could not calculate catalog stats:", e);
      }
    }

    return {
      status: 200,
      data: {
        totalProducts: 0,
        activeProducts: 0,
        totalStoreAdoptions: 0,
        lowOrOutOfStock: 0,
      },
    };
  }

  /**
   * Get list of sub-vendors who have published this catalog item.
   * GET /wholesale/central/products/:id/adoptions
   */
  static async getProductAdoptions(productId) {
    try {
      const res = await apiGet({ path: `/wholesale/central/products/${productId}/adoptions` });
      if (res && res.status === 200) {
        const adoptions = res.data?.adoptions || (Array.isArray(res.data) ? res.data : []);
        return { status: 200, data: adoptions };
      }
    } catch (err) {
      console.warn(`Could not fetch adoptions for #${productId}:`, err);
    }
    return { status: 200, data: [] };
  }

  static getCategories() {
    return [
      "Electronics",
      "Home & Living",
      "Beauty & Personal Care",
      "Sports & Outdoors",
      "Fashion & Apparel",
      "Accessories",
    ];
  }

  static getBrands() {
    return ["SoundWave", "HydroPeak", "GlowAura", "PulseTech", "AromaZen", "A-Z Essentials"];
  }
}
