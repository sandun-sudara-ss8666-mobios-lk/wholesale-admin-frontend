import defaultProductsSeed from "./defaultMasterProducts.json";

const MASTER_STORAGE_KEY = "wholesale_default_master_catalog_v2";
const LISTINGS_STORAGE_KEY = "wholesale_default_shop_listings_v2";

let memoryProducts = null;
let memoryListings = null;

function buildDefaultDetails(item) {
  const images = Array.isArray(item.images) ? item.images : [];
  const variants = Array.isArray(item.variants) ? item.variants : [];
  const specifications = Array.isArray(item.specifications) ? item.specifications : [];
  const categoryId = item.categoryId ?? item.category?.id ?? 1;
  const categoryName =
    typeof item.category === "object" ? item.category?.name : item.category || "General";

  return {
    status: item.status === "DRAFT" || item.status === "INACTIVE" ? 0 : 1,
    productName: item.title,
    shortDescription: item.shortDescription || "",
    description: item.description || "",
    productType: "2",
    bundle: null,
    category: { value: String(categoryId), label: categoryName },
    subCategory: { value: "1", label: item.subCategory || categoryName },
    subSubCategory: null,
    subSubSubCategory: null,
    brand: { value: "1", label: item.brand || "General" },
    productSKU: item.sku || `AZ-CAT-${item.id}`,
    unit: "piece",
    searchtags: Array.isArray(item.tags) ? item.tags : [],
    dropshipPrice: String(item.wholesale ?? 0),
    unitPrice: String(item.retail ?? 0),
    price_currency: item.currency || "LKR",
    MinimumOrderQty: "1",
    CurrentStockQty: String(item.stock ?? 0),
    DiscountAmount: "",
    DiscountType: "NONE",
    TaxAmount: "0",
    taxType: "",
    TaxCalculation: "INCLUDE",
    ShippingCost: "350",
    ShippingDays: "3",
    shippingCostMultiply: false,
    thumbnail: images[0] || "",
    productImages: images.slice(1),
    link: item.videoUrl || "",
    videoProvider: "YOUTUBE",
    youtubeLink: item.videoUrl || "",
    attributeValues: [],
    combinations: variants.map((v) => ({
      attributeVariation: v.name,
      stock: String(v.stock ?? 0),
      price: String(item.retail ?? 0),
      sku: `${item.sku || item.id}-${String(v.name || "").replace(/\s+/g, "-").toUpperCase()}`,
      image: images[0] || "",
    })),
    enableQuotation: false,
    enableBuyNow: true,
    showStocks: true,
    freeShipping: false,
    ShippingMethod: ["ShippingAvailable", "PickupAvailable"],
    processingFeeEnabled: true,
    processingFeeName: "Processing Fee",
    processingFee: "50",
    specifications: specifications.map((s) => ({
      specification: s.key || s.specification || "",
      details: s.value || s.details || "",
    })),
    NewProductBadge: item.isNewProductBadge || "N",
    FeatureProduct: item.isFeatured ? "Y" : "N",
    ClearanceSale: "N",
    BadgeLabel: item.badgeLabel || "",
  };
}

function hydrateSeedProduct(seed) {
  const daysAgo = Number(seed.daysAgo) || 0;
  const hoursAgo = Number(seed.hoursAgo) || 0;
  const createdAt =
    seed.createdAt ||
    new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000).toISOString();

  return {
    ...seed,
    createdAt,
    suggestedRetail: seed.retail,
    wholesalePrice: seed.wholesale,
    suggestedRetailPrice: seed.retail,
    centralStockQty: seed.stock,
    primaryImage: seed.images?.[0] || "",
    galleryImages: Array.isArray(seed.images) ? seed.images.slice(1) : [],
    details: seed.details || buildDefaultDetails(seed),
  };
}

function readProductsFromStorage() {
  if (typeof window === "undefined") {
    if (!memoryProducts) {
      memoryProducts = defaultProductsSeed.map(hydrateSeedProduct);
    }
    return memoryProducts;
  }

  try {
    const raw = window.localStorage.getItem(MASTER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seed data if storage is unreadable
  }

  const seeded = defaultProductsSeed.map(hydrateSeedProduct);
  writeProductsToStorage(seeded);
  return seeded;
}

function writeProductsToStorage(products) {
  memoryProducts = products;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors
  }
}

function readListingsFromStorage() {
  if (typeof window === "undefined") {
    if (!memoryListings) memoryListings = {};
    return memoryListings;
  }

  try {
    const raw = window.localStorage.getItem(LISTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {};
}

function writeListingsToStorage(listingsMap) {
  memoryListings = listingsMap;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LISTINGS_STORAGE_KEY, JSON.stringify(listingsMap));
  } catch {
    // Ignore storage quota errors
  }
}

function getCategoryName(item) {
  if (typeof item.category === "object") return item.category?.name || "General";
  return item.category || "General";
}

function getAdoptionsForProduct(productId, listingsMap) {
  const adoptions = [];
  Object.values(listingsMap).forEach((entry) => {
    if (String(entry.productId) === String(productId)) {
      adoptions.push({
        shopId: entry.shopId,
        shopName: `Shop #${entry.shopId}`,
        subVendorCustomTitle: entry.title,
        subVendorSellingPrice: entry.sellingPrice,
        published: Boolean(entry.published),
        salesCount: entry.salesCount || 0,
        addedAt: entry.updatedAt || entry.addedAt || new Date().toISOString(),
      });
    }
  });
  return adoptions;
}

export default class DefaultCatalogStore {
  static getCategories() {
    const products = readProductsFromStorage();
    return Array.from(new Set(products.map(getCategoryName))).sort();
  }

  static getCatalogCategoryObjects() {
    const products = readProductsFromStorage();
    const map = new Map();
    products.forEach((p) => {
      const id = p.categoryId ?? p.category?.id;
      const name = getCategoryName(p);
      if (id != null && !map.has(String(id))) {
        map.set(String(id), { id, name });
      }
    });
    return Array.from(map.values()).sort((a, b) => Number(a.id) - Number(b.id));
  }

  static getBrands() {
    const products = readProductsFromStorage();
    return Array.from(new Set(products.map((p) => p.brand).filter(Boolean))).sort();
  }

  static getMasterProducts({
    page = 1,
    limit = 10,
    search = "",
    category = "ALL",
    categoryId = null,
    brand = "ALL",
    stockStatus = "ALL",
    status = "ALL",
    sortBy = "NEWEST",
    sort = null,
  } = {}) {
    const products = readProductsFromStorage();
    const listingsMap = readListingsFromStorage();
    const q = String(search || "").trim().toLowerCase();

    let filtered = products.filter((item) => {
      const catName = getCategoryName(item);
      const itemCatId = item.categoryId ?? item.category?.id;
      const threshold = Number(item.lowStockThreshold || 20);
      const stock = Number(item.stock ?? 0);

      if (q) {
        const hay = [
          item.title,
          item.sku,
          item.barcode,
          item.brand,
          catName,
          ...(Array.isArray(item.tags) ? item.tags : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (category && category !== "ALL") {
        if (String(catName).toLowerCase() !== String(category).toLowerCase() && String(itemCatId) !== String(category)) {
          return false;
        }
      }

      if (categoryId && categoryId !== "ALL") {
        if (String(itemCatId) !== String(categoryId)) return false;
      }

      if (brand && brand !== "ALL") {
        if (String(item.brand || "").toLowerCase() !== String(brand).toLowerCase()) {
          return false;
        }
      }

      if (stockStatus === "OUT_OF_STOCK" && stock > 0) return false;
      if (stockStatus === "LOW_STOCK" && (stock <= 0 || stock > threshold)) return false;
      if (stockStatus === "IN_STOCK" && stock <= threshold) return false;

      if (status && status !== "ALL") {
        if (String(item.status || "ACTIVE").toUpperCase() !== String(status).toUpperCase()) {
          return false;
        }
      }

      return true;
    });

    const effectiveSort = sort || sortBy;
    filtered = [...filtered].sort((a, b) => {
      if (effectiveSort === "PRICE_ASC") return Number(a.wholesale) - Number(b.wholesale);
      if (effectiveSort === "PRICE_DESC") return Number(b.wholesale) - Number(a.wholesale);
      if (effectiveSort === "STOCK_DESC") return Number(b.stock) - Number(a.stock);
      if (effectiveSort === "MOST_ADOPTED") {
        return (
          getAdoptionsForProduct(b.id, listingsMap).length -
          getAdoptionsForProduct(a.id, listingsMap).length
        );
      }
      if (effectiveSort === "titleAsc") {
        return String(a.title || "").localeCompare(String(b.title || ""));
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const total = filtered.length;
    const safeLimit = Math.max(1, Number(limit) || 10);
    const safePage = Math.max(1, Number(page) || 1);
    const startIdx = (safePage - 1) * safeLimit;

    const items = filtered.slice(startIdx, startIdx + safeLimit).map((item) => {
      const adoptions = getAdoptionsForProduct(item.id, listingsMap);
      return {
        ...item,
        subVendorAdoptions: adoptions,
        shopCount: adoptions.length,
      };
    });

    return {
      items,
      total,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    };
  }

  static getMasterProductById(id) {
    const products = readProductsFromStorage();
    const listingsMap = readListingsFromStorage();
    const found = products.find((p) => String(p.id) === String(id));
    if (!found) return null;
    const adoptions = getAdoptionsForProduct(found.id, listingsMap);
    return {
      ...found,
      subVendorAdoptions: adoptions,
      shopCount: adoptions.length,
    };
  }

  static createMasterProduct(payload) {
    const products = readProductsFromStorage();
    const maxId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 1000);
    const nextId = maxId + 1;
    const details = payload.details || {};
    const categoryId = payload.categoryId ?? Number(details.category?.value || 1);
    const categoryName =
      details.category?.label ||
      this.getCatalogCategoryObjects().find((c) => String(c.id) === String(categoryId))?.name ||
      "General";

    const images = Array.isArray(payload.images) && payload.images.length > 0
      ? payload.images
      : [details.thumbnail, ...(details.productImages || [])].filter(Boolean);

    const newProduct = {
      id: nextId,
      sku: details.productSKU || `AZ-CAT-${nextId}`,
      barcode: `89010${nextId}000`,
      title: payload.title,
      brand: details.brand?.label || "General",
      categoryId,
      category: { id: categoryId, name: categoryName },
      subCategory: details.subCategory?.label || categoryName,
      shortDescription: payload.shortDescription || details.shortDescription || "",
      description: payload.description || "",
      wholesale: Number(payload.wholesale ?? payload.retail ?? 0),
      retail: Number(payload.retail ?? payload.wholesale ?? 0),
      suggestedRetail: Number(payload.retail ?? payload.wholesale ?? 0),
      stock: Number(payload.stock ?? 0),
      lowStockThreshold: 20,
      status: Number(details.status ?? 1) === 0 ? "DRAFT" : "ACTIVE",
      currency: payload.currency || details.price_currency || "LKR",
      createdAt: new Date().toISOString(),
      images,
      videoUrl: payload.videoUrl || details.link || details.youtubeLink || "",
      variants: Array.isArray(payload.variants) ? payload.variants : [],
      specifications: Array.isArray(details.specifications)
        ? details.specifications.map((s) => ({
            key: s.specification || s.key || "",
            value: s.details || s.value || "",
          }))
        : [],
      tags: Array.isArray(details.searchtags) ? details.searchtags : [],
      shippingWeightKg: 0.4,
      packageDimensionsCm: { length: 18, width: 14, height: 8 },
      isNewProductBadge: details.NewProductBadge || "Y",
      badgeLabel: details.BadgeLabel || "NEW",
      isFeatured: details.FeatureProduct === "Y",
      details,
    };

    const updated = [newProduct, ...products];
    writeProductsToStorage(updated);
    return newProduct;
  }

  static updateMasterProduct(id, payload) {
    const products = readProductsFromStorage();
    const idx = products.findIndex((p) => String(p.id) === String(id));
    if (idx === -1) return null;

    const existing = products[idx];
    const details = payload.details ? { ...existing.details, ...payload.details } : existing.details;
    const categoryId = payload.categoryId ?? existing.categoryId;
    const categoryName =
      details?.category?.label ||
      (typeof existing.category === "object" ? existing.category?.name : existing.category) ||
      "General";

    const images = Array.isArray(payload.images)
      ? payload.images
      : details?.thumbnail
      ? [details.thumbnail, ...(details.productImages || [])].filter(Boolean)
      : existing.images;

    const updatedProduct = {
      ...existing,
      title: payload.title ?? existing.title,
      shortDescription:
        payload.shortDescription ?? details?.shortDescription ?? existing.shortDescription,
      description: payload.description ?? existing.description,
      sku: details?.productSKU || existing.sku,
      brand: details?.brand?.label || existing.brand,
      categoryId,
      category: { id: categoryId, name: categoryName },
      subCategory: details?.subCategory?.label || existing.subCategory,
      wholesale: payload.wholesale !== undefined ? Number(payload.wholesale) : existing.wholesale,
      retail: payload.retail !== undefined ? Number(payload.retail) : existing.retail,
      suggestedRetail:
        payload.retail !== undefined ? Number(payload.retail) : existing.suggestedRetail,
      stock: payload.stock !== undefined ? Number(payload.stock) : existing.stock,
      status:
        details?.status !== undefined
          ? Number(details.status) === 0
            ? "DRAFT"
            : "ACTIVE"
          : existing.status,
      images,
      videoUrl:
        payload.videoUrl ?? details?.link ?? details?.youtubeLink ?? existing.videoUrl,
      variants: payload.variants !== undefined ? payload.variants : existing.variants,
      specifications: Array.isArray(details?.specifications)
        ? details.specifications.map((s) => ({
            key: s.specification || s.key || "",
            value: s.details || s.value || "",
          }))
        : existing.specifications,
      tags: Array.isArray(details?.searchtags) ? details.searchtags : existing.tags,
      details,
    };

    const next = [...products];
    next[idx] = updatedProduct;
    writeProductsToStorage(next);
    return updatedProduct;
  }

  static deleteMasterProduct(id) {
    const products = readProductsFromStorage();
    const filtered = products.filter((p) => String(p.id) !== String(id));
    writeProductsToStorage(filtered);

    const listingsMap = readListingsFromStorage();
    let changed = false;
    Object.keys(listingsMap).forEach((key) => {
      if (String(listingsMap[key].productId) === String(id)) {
        delete listingsMap[key];
        changed = true;
      }
    });
    if (changed) writeListingsToStorage(listingsMap);
    return true;
  }

  static toggleMasterProductStatus(id) {
    const products = readProductsFromStorage();
    const idx = products.findIndex((p) => String(p.id) === String(id));
    if (idx === -1) return null;

    const currentStatus = String(products[idx].status || "ACTIVE").toUpperCase();
    const nextStatus = currentStatus === "ACTIVE" ? "DRAFT" : "ACTIVE";
    const next = [...products];
    next[idx] = {
      ...products[idx],
      status: nextStatus,
      details: {
        ...products[idx].details,
        status: nextStatus === "ACTIVE" ? 1 : 0,
      },
    };
    writeProductsToStorage(next);
    return next[idx];
  }

  static getCatalogStats() {
    const products = readProductsFromStorage();
    const listingsMap = readListingsFromStorage();
    const totalProducts = products.length;
    const activeProducts = products.filter(
      (p) => String(p.status || "ACTIVE").toUpperCase() === "ACTIVE"
    ).length;
    const lowOrOutOfStock = products.filter(
      (p) => Number(p.stock ?? 0) <= Number(p.lowStockThreshold || 20)
    ).length;
    const totalStoreAdoptions = Object.keys(listingsMap).length;

    return {
      totalProducts,
      activeProducts,
      totalStoreAdoptions,
      lowOrOutOfStock,
    };
  }

  static _mergeShopListing(product, shopId, listingsMap, previousLoginAt, firstLogin) {
    const key = `${shopId}:${product.id}`;
    const listing = listingsMap[key] || null;
    const createdMs = new Date(product.createdAt).getTime();
    const cutoffMs = previousLoginAt ? new Date(previousLoginAt).getTime() : null;
    const isNew = firstLogin
      ? false
      : cutoffMs && !Number.isNaN(cutoffMs)
      ? createdMs > cutoffMs
      : Date.now() - createdMs < 24 * 3600 * 1000;

    return {
      ...product,
      listingId: listing ? listing.listingId : null,
      published: listing ? Boolean(listing.published) : false,
      sellingPrice: listing ? listing.sellingPrice : null,
      title: listing?.title || product.title,
      shortDescription: listing?.shortDescription ?? product.shortDescription,
      description: listing?.description ?? product.description,
      images:
        Array.isArray(listing?.images) && listing.images.length > 0
          ? listing.images
          : product.images,
      videoUrl: listing?.videoUrl !== undefined ? listing.videoUrl : product.videoUrl,
      suggestedRetail: product.retail,
      isNew,
    };
  }

  static getVendorCatalog(
    shopId,
    {
      page = 1,
      limit = 24,
      q = "",
      categoryId = null,
      listed = false,
      newOnly = false,
      sort = "newFirst",
      productId = null,
      publishedFilter = "ALL",
      previousLoginAt = null,
      firstLogin = false,
    } = {}
  ) {
    const products = readProductsFromStorage();
    const listingsMap = readListingsFromStorage();
    const search = String(q || "").trim().toLowerCase();

    const activeProducts = products.filter(
      (p) => String(p.status || "ACTIVE").toUpperCase() === "ACTIVE"
    );

    let merged = activeProducts.map((p) =>
      this._mergeShopListing(p, shopId || "default", listingsMap, previousLoginAt, firstLogin)
    );

    merged = merged.filter((item) => {
      if (productId && String(item.id) !== String(productId)) return false;

      if (search) {
        const hay = [
          item.title,
          item.sku,
          item.brand,
          getCategoryName(item),
          ...(Array.isArray(item.tags) ? item.tags : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }

      if (categoryId && categoryId !== "ALL") {
        const itemCatId = item.categoryId ?? item.category?.id;
        const catName = getCategoryName(item);
        if (
          String(itemCatId) !== String(categoryId) &&
          String(catName).toLowerCase() !== String(categoryId).toLowerCase()
        ) {
          return false;
        }
      }

      if (listed && !item.listingId) return false;
      if (newOnly && !item.isNew) return false;

      if (publishedFilter === "PUBLISHED" && !item.published) return false;
      if (publishedFilter === "UNPUBLISHED" && item.published) return false;

      return true;
    });

    merged.sort((a, b) => {
      if (sort === "titleAsc") {
        return String(a.title || "").localeCompare(String(b.title || ""));
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const total = merged.length;
    const safeLimit = Math.max(1, Number(limit) || 24);
    const safePage = Math.max(1, Number(page) || 1);
    const startIdx = (safePage - 1) * safeLimit;

    return {
      items: merged.slice(startIdx, startIdx + safeLimit),
      total,
      page: safePage,
      limit: safeLimit,
    };
  }

  static getVendorCatalogProductById(shopId, productId) {
    const products = readProductsFromStorage();
    const listingsMap = readListingsFromStorage();
    const product = products.find((p) => String(p.id) === String(productId));
    if (!product) return null;
    return this._mergeShopListing(product, shopId || "default", listingsMap, null, false);
  }

  static updateShopListing(shopId, productId, payload) {
    const products = readProductsFromStorage();
    const product = products.find((p) => String(p.id) === String(productId));
    if (!product) return null;

    const listingsMap = readListingsFromStorage();
    const normalizedShopId = shopId || "default";
    const key = `${normalizedShopId}:${productId}`;
    const existing = listingsMap[key];
    const now = new Date().toISOString();

    const nextListing = {
      listingId: existing?.listingId || `LST-${normalizedShopId}-${productId}`,
      shopId: normalizedShopId,
      productId: product.id,
      published:
        payload.published !== undefined
          ? Boolean(payload.published)
          : Boolean(existing?.published ?? false),
      sellingPrice:
        payload.sellingPrice !== undefined
          ? Number(payload.sellingPrice)
          : existing?.sellingPrice ?? product.retail,
      title: payload.title !== undefined ? payload.title : existing?.title || product.title,
      shortDescription:
        payload.shortDescription !== undefined
          ? payload.shortDescription
          : existing?.shortDescription ?? product.shortDescription,
      description:
        payload.description !== undefined
          ? payload.description
          : existing?.description ?? product.description,
      images:
        payload.images !== undefined
          ? payload.images
          : existing?.images || product.images,
      videoUrl:
        payload.videoUrl !== undefined
          ? payload.videoUrl
          : existing?.videoUrl ?? product.videoUrl,
      addedAt: existing?.addedAt || now,
      updatedAt: now,
    };

    listingsMap[key] = nextListing;
    writeListingsToStorage(listingsMap);
    return this._mergeShopListing(product, normalizedShopId, listingsMap, null, false);
  }
}
