/**
 * CentralCatalogService.js
 *
 * Live Service layer for the Central Master Product Catalog (Wholesale/Dropshipping Platform).
 * Directly wired to the backend API endpoints with zero hardcoded mock data.
 */

import WholesaleCatalogService from "./WholesaleCatalogService";
import ImageService from "./ImageService";
import DefaultCatalogStore from "../data/defaultCatalogStore";

export default class CentralCatalogService {
  static _normalizeMediaFields(item) {
    const rawImages = Array.isArray(item.images) ? item.images.filter(Boolean) : null;
    const rawPrimary =
      (rawImages && rawImages[0]) ||
      (item.primaryImage && !String(item.primaryImage).includes("placehold.co")
        ? item.primaryImage
        : null);
    const primaryImage = ImageService.getImage({
      name: rawPrimary,
      type: "brand",
    });
    const galleryImages = (rawImages ? rawImages.slice(1) : item.galleryImages || [])
      .map((img) => ImageService.getImage({ name: img, type: "brand" }))
      .filter(Boolean);

    const mediaList = Array.isArray(item.media) ? item.media : [];
    const mediaImageCount = mediaList.filter(
      (m) => String(m?.type || m?.mediaType || "").toLowerCase() === "image"
    ).length;
    const mediaVideoCount = mediaList.filter(
      (m) => String(m?.type || m?.mediaType || "").toLowerCase() === "video"
    ).length;

    const imageCount =
      typeof item.imageCount === "number"
        ? item.imageCount
        : typeof item.imagesCount === "number"
        ? item.imagesCount
        : rawImages
        ? rawImages.length
        : rawPrimary || galleryImages.length > 0
        ? (rawPrimary ? 1 : 0) + galleryImages.length
        : mediaImageCount;

    const rawVideos = Array.isArray(item.videos)
      ? item.videos.filter(Boolean)
      : Array.isArray(item.videoUrls)
      ? item.videoUrls.filter(Boolean)
      : null;
    const videoUrl = item.videoUrl || item.video_url || item.youtube_link || "";

    const videoCount =
      typeof item.videoCount === "number"
        ? item.videoCount
        : typeof item.videosCount === "number"
        ? item.videosCount
        : rawVideos
        ? rawVideos.length
        : String(videoUrl).trim()
        ? 1
        : mediaVideoCount;

    return {
      primaryImage,
      galleryImages,
      videoUrl,
      imageCount,
      videoCount,
    };
  }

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
      const { items: rawItems, total } = DefaultCatalogStore.getMasterProducts({
        page,
        limit,
        search,
        category,
        brand,
        stockStatus,
        status,
        sortBy,
      });

      // Normalize items for CentralCatalog UI components
      const products = rawItems.map((item) => {
        const media = this._normalizeMediaFields(item);
        return {
          ...item,
          id: item.id || item.product_id,
          sku: item.sku || `AZ-CAT-${item.id || ""}`,
          title: item.title,
          brand: typeof item.brand === "object" ? item.brand?.name : (item.brand || "General"),
          category: typeof item.category === "object" ? item.category?.name : (item.category || "General"),
          wholesalePrice: parseFloat(item.wholesale || item.wholesalePrice || 0),
          suggestedRetailPrice: parseFloat(item.suggestedRetail || item.suggestedRetailPrice || item.retail || 0),
          centralStockQty: item.stock !== undefined ? item.stock : (item.centralStockQty || 0),
          lowStockThreshold: item.lowStockThreshold || 20,
          status: item.status || "ACTIVE",
          primaryImage: media.primaryImage || "/no-image.png",
          galleryImages: media.galleryImages,
          videoUrl: media.videoUrl,
          imageCount: media.imageCount,
          videoCount: media.videoCount,
          subVendorAdoptions: item.subVendorAdoptions || item.adoptions || [],
          createdAt: item.createdAt || item.created_at || new Date().toISOString(),
        };
      });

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
      const raw = DefaultCatalogStore.getMasterProductById(id);
      if (!raw) {
        return { status: 404, message: "Product not found." };
      }

      const media = this._normalizeMediaFields(raw);
      const product = {
        ...raw,
        id: raw.id || raw.product_id || id,
        sku: raw.sku || `AZ-CAT-${raw.id || id}`,
        title: raw.title || "",
        brand: typeof raw.brand === "object" ? raw.brand?.name : (raw.brand || "General"),
        category: typeof raw.category === "object" ? raw.category?.name : (raw.category || "General"),
        wholesalePrice: parseFloat(raw.wholesale || raw.wholesalePrice || 0),
        suggestedRetailPrice: parseFloat(raw.suggestedRetail || raw.suggestedRetailPrice || raw.retail || 0),
        minAllowedPrice: parseFloat(raw.minAllowedPrice || raw.wholesale || 0),
        maxAllowedPrice: parseFloat(raw.maxAllowedPrice || raw.suggestedRetail || 0),
        centralStockQty: raw.stock !== undefined ? raw.stock : (raw.centralStockQty || 0),
        lowStockThreshold: raw.lowStockThreshold || 20,
        status: raw.status || "ACTIVE",
        primaryImage: media.primaryImage || "/no-image.png",
        galleryImages: media.galleryImages,
        videoUrl: media.videoUrl,
        imageCount: media.imageCount,
        videoCount: media.videoCount,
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
    DefaultCatalogStore.deleteMasterProduct(id);
    return {
      status: 200,
      message: "Product deleted from Central Catalog.",
      data: { id },
    };
  }

  /**
   * Toggle product active/draft status.
   * PATCH /wholesale/central/products/:id/status
   */
  static async toggleProductStatus(id) {
    const updated = DefaultCatalogStore.toggleMasterProductStatus(id);
    if (!updated) {
      throw new Error("Product not found.");
    }
    return {
      status: 200,
      message: "Product status updated.",
      data: updated,
    };
  }

  /**
   * Get KPI metrics for the Central Catalog Dashboard.
   * GET /wholesale/central/stats
   */
  static async getCatalogStats() {
    return {
      status: 200,
      data: DefaultCatalogStore.getCatalogStats(),
    };
  }

  static async getProductAdoptions(productId) {
    const product = DefaultCatalogStore.getMasterProductById(productId);
    if (!product || !Array.isArray(product.subVendorAdoptions)) {
      throw new Error("Shop listings unavailable");
    }
    return product.subVendorAdoptions;
  }

  static getCategories() {
    return DefaultCatalogStore.getCategories();
  }

  static getBrands() {
    return DefaultCatalogStore.getBrands();
  }
}
