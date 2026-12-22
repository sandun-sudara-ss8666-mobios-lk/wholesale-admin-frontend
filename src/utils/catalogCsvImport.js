import { combinedProductSchema } from "../schema/AddProduct/combinedProductSchema";
import { masterProductChanges } from "../pages/Vendor/AddNewProduct/catalogProductDetails";
import ImageService from "../service/ImageService";
import ExcelJS from "exceljs";

const VALID_UNITS = new Set([
  "piece",
  "gram",
  "kilogram",
  "liter",
  "milliliter",
  "box",
  "bottle",
  "packet",
  "can",
  "dozen",
  "each",
]);

const VALID_DISCOUNT_TYPES = new Set(["NONE", "FLAT", "PERCENT"]);
const VALID_TAX_MODELS = new Set(["INCLUDE", "EXCLUDE"]);
const VALID_BADGE_LABELS = new Set(["NEW", "UPDATED"]);

export const CSV_TEMPLATE_COLUMNS = [
  { key: "product_name", required: true, note: "Master product name" },
  { key: "short_description", required: true, note: "Concise product summary" },
  { key: "description", required: false, note: "Detailed description (text or HTML)" },
  { key: "status", required: false, note: "Active or Inactive (default: Active)" },
  { key: "category", required: true, note: "Category name or numeric ID" },
  { key: "sub_category", required: true, note: "Sub-category name or numeric ID" },
  { key: "sub_sub_category", required: false, note: "Optional 3rd-level category name/ID" },
  { key: "sub_sub_sub_category", required: false, note: "Optional 4th-level category name/ID" },
  { key: "brand", required: true, note: "Brand name or numeric ID" },
  { key: "sku", required: false, note: "Optional product SKU" },
  { key: "unit", required: true, note: "piece, gram, kilogram, liter, box, etc." },
  { key: "search_tags", required: false, note: "Pipe | or comma-separated keywords (<=100 chars)" },
  { key: "new_product_badge", required: false, note: "Y or N (default: N)" },
  { key: "badge_label", required: false, note: "NEW or UPDATED (required if badge is Y)" },
  { key: "feature_product", required: false, note: "Y or N (default: N)" },
  { key: "clearance_sale", required: false, note: "Y or N (default: N)" },
  { key: "price_currency", required: false, note: "Currency code (e.g. LKR) or blank for shop currency" },
  { key: "wholesale_price", required: false, note: "Drop Shipping Price (defaults to unit_price if blank)" },
  { key: "unit_price", required: true, note: "Recommended Selling Price (market price; positive number)" },
  { key: "compare_price", required: false, note: "Optional compare-at price" },
  { key: "discount_type", required: false, note: "NONE, FLAT, or PERCENT (default: NONE)" },
  { key: "discount_amount", required: false, note: "Required when discount_type is FLAT or PERCENT" },
  { key: "minimum_order_qty", required: true, note: "Positive integer (default: 1)" },
  { key: "current_stock_qty", required: true, note: "Positive integer (or auto-summed from variations)" },
  { key: "tax_calculation", required: false, note: "INCLUDE or EXCLUDE (default: INCLUDE)" },
  { key: "tax_amount", required: false, note: "Tax percentage 0-100 (default: 0)" },
  { key: "shipping_methods", required: true, note: "ShippingAvailable|PickupAvailable" },
  { key: "free_shipping", required: false, note: "true or false (default: false)" },
  { key: "shipping_cost_multiply", required: false, note: "true or false (default: false)" },
  { key: "shipping_cost", required: false, note: "Positive number when ShippingAvailable & not free" },
  { key: "shipping_days", required: false, note: "Positive integer when ShippingAvailable" },
  { key: "processing_fee_enabled", required: false, note: "true or false (default: true)" },
  { key: "processing_fee_name", required: false, note: "Default: Processing Fee" },
  { key: "processing_fee", required: false, note: "Positive number when enabled (default: 50)" },
  { key: "enable_buy_now", required: false, note: "true or false (default: true)" },
  { key: "show_stocks", required: false, note: "true or false (default: true)" },
  { key: "enable_quotation", required: false, note: "true or false (default: false)" },
  { key: "thumbnail_url", required: true, note: "Main image URL (https://...) or uploaded filename" },
  { key: "additional_image_urls", required: false, note: "Pipe | separated image URLs" },
  { key: "video_url", required: false, note: "Optional YouTube video URL" },
  { key: "specifications", required: false, note: "Pipe | separated Key:Value pairs" },
  { key: "variations", required: false, note: "Pipe | separated Name:stock=10:price=2500:sku=S1:image=https://..." },
];

const HEADER_ALIASES = {
  name: "product_name",
  title: "product_name",
  productname: "product_name",
  shortdescription: "short_description",
  productsku: "sku",
  product_sku: "sku",
  subcategory: "sub_category",
  subsubcategory: "sub_sub_category",
  subsubsubcategory: "sub_sub_sub_category",
  keywords: "search_tags",
  searchtags: "search_tags",
  retail_price: "unit_price",
  suggested_retail_price: "unit_price",
  msrp: "unit_price",
  unitprice: "unit_price",
  wholesale: "wholesale_price",
  wholesale_cost: "wholesale_price",
  stock: "current_stock_qty",
  currentstockqty: "current_stock_qty",
  minimumorderqty: "minimum_order_qty",
  shipping_method: "shipping_methods",
  shippingmethod: "shipping_methods",
  thumbnail: "thumbnail_url",
  main_image_url: "thumbnail_url",
  primary_image: "thumbnail_url",
  primary_image_url: "thumbnail_url",
  product_images: "additional_image_urls",
  gallery_images: "additional_image_urls",
  gallery_image_urls: "additional_image_urls",
  youtube_link: "video_url",
  videourl: "video_url",
  combinations: "variations",
};

export function normalizeCsvHeader(header) {
  const cleaned = String(header || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return HEADER_ALIASES[cleaned] || cleaned;
}

/**
 * RFC 4180 compliant CSV parser supporting quoted commas, embedded newlines,
 * escaped double quotes (""), and UTF-8 BOM.
 */
export function parseCsvText(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "");
  const rows = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => String(cell).trim() !== ""));
  if (nonEmptyRows.length === 0) {
    return { headers: [], records: [] };
  }

  const headers = nonEmptyRows[0].map(normalizeCsvHeader);
  const records = nonEmptyRows.slice(1).map((cells, idx) => {
    const obj = {};
    headers.forEach((h, colIdx) => {
      if (h) {
        obj[h] = String(cells[colIdx] ?? "").trim();
      }
    });
    return {
      rowNumber: idx + 1,
      raw: obj,
    };
  });

  return { headers, records };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateSampleCsv({ categories = [], subCategoriesByCatId = {}, brands = [] } = {}) {
  const headers = CSV_TEMPLATE_COLUMNS.map((c) => c.key.replaceAll("_", " ").toUpperCase());
  const validPairs = categories.flatMap((category) =>
    (subCategoriesByCatId[String(category.id)] || []).map((subCategory) => ({ category, subCategory }))
  );
  if (!validPairs.length || !brands.length) {
    return `\uFEFF${headers.map(escapeCsvCell).join(",")}`;
  }

  const products = [
    ["Wireless Headphones", "Over-ear Bluetooth headphones", "piece", "12500", "8500", "120", "headphones|wireless|audio", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"],
    ["Insulated Water Bottle", "Stainless steel bottle for hot and cold drinks", "bottle", "3490", "2200", "80", "bottle|insulated|stainless", "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800"],
    ["Ceramic Coffee Mug", "Everyday ceramic mug with a comfortable handle", "piece", "1800", "1100", "60", "mug|ceramic|kitchen", "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800"],
    ["Travel Backpack", "Compact backpack with a front storage pocket", "piece", "8900", "6200", "25", "backpack|travel|bag", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800"],
    ["Wireless Computer Mouse", "Wireless mouse for home or office", "piece", "2750", "1800", "55", "mouse|wireless|computer", "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800"],
  ];
  const sampleRows = products.map((product, index) => {
    const [product_name, short_description, unit, unit_price, wholesale_price, current_stock_qty, search_tags, thumbnail_url] = product;
    const { category, subCategory } = validPairs[index % validPairs.length];
    return {
      product_name,
      short_description,
      description: short_description,
      status: "Active",
      category: category.name,
      sub_category: subCategory.name,
      sub_sub_category: "",
      sub_sub_sub_category: "",
      brand: brands[index % brands.length].name,
      sku: `AZ-SAMPLE-${String(index + 1).padStart(3, "0")}`,
      unit,
      search_tags,
      new_product_badge: "N",
      badge_label: "",
      feature_product: "N",
      clearance_sale: "N",
      price_currency: "",
      wholesale_price,
      unit_price,
      compare_price: "",
      discount_type: "NONE",
      discount_amount: "",
      minimum_order_qty: "1",
      current_stock_qty,
      tax_calculation: "INCLUDE",
      tax_amount: "0",
      shipping_methods: "ShippingAvailable",
      free_shipping: "true",
      shipping_cost_multiply: "false",
      shipping_cost: "0",
      shipping_days: "3",
      processing_fee_enabled: "false",
      processing_fee_name: "",
      processing_fee: "",
      enable_buy_now: "true",
      show_stocks: "true",
      enable_quotation: "false",
      thumbnail_url,
      additional_image_urls: "",
      video_url: "",
      specifications: "",
      variations: "",
    };
  });

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...sampleRows.map((row) =>
      CSV_TEMPLATE_COLUMNS.map((column) => escapeCsvCell(row[column.key])).join(",")
    ),
  ];

  return `\uFEFF${lines.join("\r\n")}`;
}

export async function generateSampleWorkbook(metadata = {}) {
  const csv = generateSampleCsv(metadata);
  const { records } = parseCsvText(csv);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Master Catalog";

  const productsSheet = workbook.addWorksheet("Products", { views: [{ state: "frozen", ySplit: 1 }] });
  const productHeaders = CSV_TEMPLATE_COLUMNS.map((column) => column.key.replaceAll("_", " ").toUpperCase());
  productsSheet.addRow(productHeaders);
  records.forEach(({ raw }) => productsSheet.addRow(CSV_TEMPLATE_COLUMNS.map((column) => raw[column.key] || "")));

  const categoriesSheet = workbook.addWorksheet("Categories", { views: [{ state: "frozen", ySplit: 1 }] });
  categoriesSheet.addRow(["CATEGORY ID", "CATEGORY"]);
  metadata.categories.forEach((category) => categoriesSheet.addRow([category.id, category.name]));

  const subCategoriesSheet = workbook.addWorksheet("Subcategories", { views: [{ state: "frozen", ySplit: 1 }] });
  subCategoriesSheet.addRow(["SUBCATEGORY ID", "SUBCATEGORY", "CATEGORY ID", "CATEGORY"]);
  metadata.categories.forEach((category) => {
    (metadata.subCategoriesByCatId?.[String(category.id)] || []).forEach((subCategory) => {
      subCategoriesSheet.addRow([subCategory.id, subCategory.name, category.id, category.name]);
    });
  });

  const brandsSheet = workbook.addWorksheet("Brands", { views: [{ state: "frozen", ySplit: 1 }] });
  brandsSheet.addRow(["BRAND ID", "BRAND"]);
  metadata.brands.forEach((brand) => brandsSheet.addRow([brand.id, brand.name]));

  workbook.worksheets.forEach((sheet) => {
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E7187" } };
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columnCount } };
    sheet.columns.forEach((column) => {
      const maxLength = Math.max(12, ...column.values.map((value) => String(value ?? "").length));
      column.width = Math.min(maxLength + 2, 48);
    });
  });

  return workbook.xlsx.writeBuffer();
}

export async function parseCatalogExcelFile(file) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const sheet = workbook.getWorksheet("Products") || workbook.worksheets[0];
  if (!sheet) return { headers: [], records: [] };

  const headerCells = sheet.getRow(1).values.slice(1);
  const headers = headerCells.map((value) => normalizeCsvHeader(String(value ?? "")));
  const records = [];
  let productIndex = 0;
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const raw = {};
    headers.forEach((header, index) => {
      const cellValue = row.getCell(index + 1).value;
      const value = cellValue && typeof cellValue === "object" && "text" in cellValue
        ? cellValue.text
        : cellValue;
      if (header) raw[header] = String(value ?? "").trim();
    });
    if (Object.values(raw).some((value) => value !== "")) {
      productIndex += 1;
      records.push({ rowNumber: productIndex, raw });
    }
  });
  return { headers, records };
}

function parseBool(value, defaultValue = false) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return defaultValue;
  }
  const normalized = String(value).trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(normalized)) return true;
  if (["false", "0", "no", "n"].includes(normalized)) return false;
  return defaultValue;
}

function parseYN(value, defaultValue = "N") {
  return parseBool(value, defaultValue === "Y") ? "Y" : "N";
}

function parseList(value) {
  if (!value) return [];
  const separator = String(value).includes("|") ? "|" : ",";
  return String(value)
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

function isValidImageRef(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      return Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }
  // Allow existing uploaded bare filename or /media/... path
  return trimmed.length <= 255 && !/\s/.test(trimmed);
}

function findOptionByIdOrName(options = [], rawInput) {
  const query = String(rawInput || "").trim();
  if (!query) return null;
  const lower = query.toLowerCase();
  const match = options.find(
    (opt) =>
      String(opt.id).toLowerCase() === lower ||
      String(opt.name || "").trim().toLowerCase() === lower
  );
  return match ? { value: String(match.id), label: match.name } : null;
}

function parseSpecifications(rawValue) {
  if (!rawValue) return [];
  const trimmed = String(rawValue).trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((s) => ({
            specification: String(s.specification || s.name || s.key || "").trim(),
            details: String(s.details || s.value || "").trim(),
          }))
          .filter((s) => s.specification && s.details);
      }
    } catch {
      // Fall through to delimiter parsing
    }
  }
  return trimmed
    .split("|")
    .map((pair) => {
      const colonIdx = pair.indexOf(":");
      if (colonIdx === -1) return null;
      const specification = pair.slice(0, colonIdx).trim();
      const details = pair.slice(colonIdx + 1).trim();
      return specification && details ? { specification, details } : null;
    })
    .filter(Boolean);
}

function parseVariations(rawValue, fallbackPrice, fallbackImage) {
  if (!rawValue) return [];
  const trimmed = String(rawValue).trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((v) => ({
            attributeVariation: String(v.attributeVariation || v.name || v.variation || "").trim(),
            stock: String(v.stock ?? "0").trim(),
            price: String(v.price ?? fallbackPrice ?? "").trim(),
            sku: String(v.sku || "").trim(),
            image: String(v.image || fallbackImage || "").trim(),
          }))
          .filter((v) => v.attributeVariation);
      }
    } catch {
      // Fall through to delimiter parsing
    }
  }

  return trimmed
    .split("|")
    .map((entry) => {
      const parts = entry.split(":").map((p) => p.trim()).filter(Boolean);
      if (parts.length === 0) return null;

      // Note: image=https://... contains colons, so re-join tokens that don't start with a known key
      const knownKeys = ["stock=", "price=", "sku=", "image="];
      const merged = [];
      for (const token of parts) {
        if (merged.length > 0 && !knownKeys.some((k) => token.toLowerCase().startsWith(k)) && token.startsWith("//")) {
          merged[merged.length - 1] = `${merged[merged.length - 1]}:${token}`;
        } else {
          merged.push(token);
        }
      }

      const name = merged[0];
      const row = {
        attributeVariation: name,
        stock: "0",
        price: String(fallbackPrice || ""),
        sku: "",
        image: String(fallbackImage || ""),
      };

      merged.slice(1).forEach((kv) => {
        const eqIdx = kv.indexOf("=");
        if (eqIdx === -1) return;
        const k = kv.slice(0, eqIdx).trim().toLowerCase();
        const v = kv.slice(eqIdx + 1).trim();
        if (k === "stock") row.stock = v;
        else if (k === "price") row.price = v;
        else if (k === "sku") row.sku = v;
        else if (k === "image") row.image = v;
      });
      return row;
    })
    .filter(Boolean);
}

/**
 * Transform one parsed CSV record into the exact VendorAddNewProduct (masterCatalog) formData,
 * validate against combinedProductSchema + wholesale/image URL checks, and build the API payload.
 */
export async function buildAndValidateCatalogRow(raw, rowNumber, metadata) {
  const {
    categories = [],
    subCategoriesByCatId = {},
    subSubCategoriesBySubId = {},
    subSubSubCategoriesBySubSubId = {},
    brands = [],
    savedCurrencies = [],
  } = metadata;

  const extraErrors = [];

  const categoryOption = findOptionByIdOrName(categories, raw.category);
  if (!categoryOption && raw.category) {
    extraErrors.push(`Category "${raw.category}" not found.`);
  }

  const subCatList = categoryOption
    ? subCategoriesByCatId[String(categoryOption.value)] || []
    : [];
  const subCategoryOption = findOptionByIdOrName(subCatList, raw.sub_category);
  if (categoryOption && raw.sub_category && !subCategoryOption) {
    extraErrors.push(
      `Sub Category "${raw.sub_category}" not found under "${categoryOption.label}".`
    );
  }

  const subSubList = subCategoryOption
    ? subSubCategoriesBySubId[String(subCategoryOption.value)] || []
    : [];
  const subSubCategoryOption = raw.sub_sub_category
    ? findOptionByIdOrName(subSubList, raw.sub_sub_category)
    : null;
  if (subCategoryOption && raw.sub_sub_category && !subSubCategoryOption) {
    extraErrors.push(`Sub Sub Category "${raw.sub_sub_category}" not found.`);
  }

  const subSubSubList = subSubCategoryOption
    ? subSubSubCategoriesBySubSubId[String(subSubCategoryOption.value)] || []
    : [];
  const subSubSubCategoryOption = raw.sub_sub_sub_category
    ? findOptionByIdOrName(subSubSubList, raw.sub_sub_sub_category)
    : null;
  if (subSubCategoryOption && raw.sub_sub_sub_category && !subSubSubCategoryOption) {
    extraErrors.push(`Sub Sub Sub Category "${raw.sub_sub_sub_category}" not found.`);
  }

  const brandOption = findOptionByIdOrName(brands, raw.brand);
  if (raw.brand && !brandOption) {
    extraErrors.push(`Brand "${raw.brand}" not found.`);
  }

  const normalizedUnit = String(raw.unit || "").trim().toLowerCase();
  if (normalizedUnit && !VALID_UNITS.has(normalizedUnit)) {
    extraErrors.push(
      `Invalid unit "${raw.unit}". Allowed: ${Array.from(VALID_UNITS).join(", ")}.`
    );
  }

  const statusNormalized = String(raw.status || "Active").trim().toLowerCase();
  const statusValue =
    statusNormalized === "0" || statusNormalized === "inactive" ? 0 : 1;

  const thumbnailRaw = String(raw.thumbnail_url || "").trim();
  if (thumbnailRaw && !isValidImageRef(thumbnailRaw)) {
    extraErrors.push("Thumbnail URL must be a valid http(s) URL or filename.");
  }

  const additionalImagesRaw = parseList(raw.additional_image_urls);
  additionalImagesRaw.forEach((imgUrl, idx) => {
    if (!isValidImageRef(imgUrl)) {
      extraErrors.push(`Additional image #${idx + 1} ("${imgUrl}") is not a valid URL.`);
    }
  });

  const discountTypeRaw = String(raw.discount_type || "NONE").trim().toUpperCase();
  const discountType = VALID_DISCOUNT_TYPES.has(discountTypeRaw)
    ? discountTypeRaw
    : "NONE";
  if (raw.discount_type && !VALID_DISCOUNT_TYPES.has(discountTypeRaw)) {
    extraErrors.push('Discount Type must be NONE, FLAT, or PERCENT.');
  }

  const taxModelRaw = String(raw.tax_calculation || "INCLUDE").trim().toUpperCase();
  const taxCalculation = VALID_TAX_MODELS.has(taxModelRaw) ? taxModelRaw : "INCLUDE";

  const newBadge = parseYN(raw.new_product_badge, "N");
  const badgeLabelRaw = String(raw.badge_label || "").trim().toUpperCase();
  const badgeLabel =
    newBadge === "Y" && VALID_BADGE_LABELS.has(badgeLabelRaw)
      ? badgeLabelRaw
      : badgeLabelRaw;

  const freeShipping = parseBool(raw.free_shipping, false);
  const shippingMethods = parseList(raw.shipping_methods);
  const normalizedMethods = shippingMethods.length > 0 ? shippingMethods : ["ShippingAvailable"];

  const processingFeeEnabled = parseBool(raw.processing_fee_enabled, true);
  const processingFeeName = processingFeeEnabled
    ? raw.processing_fee_name || "Processing Fee"
    : "";
  const processingFee = processingFeeEnabled ? raw.processing_fee || "50" : "";

  const priceCurrency = String(raw.price_currency || "").trim().toUpperCase();
  if (
    priceCurrency &&
    savedCurrencies.length > 0 &&
    !savedCurrencies.includes(priceCurrency)
  ) {
    extraErrors.push(
      `Currency "${priceCurrency}" has no saved super-admin exchange rate.`
    );
  }

  const combinations = parseVariations(raw.variations, raw.unit_price, thumbnailRaw);
  const totalVariationStock = combinations.reduce(
    (sum, c) => sum + (Number.parseInt(c.stock, 10) || 0),
    0
  );
  const effectiveStock =
    combinations.length > 0
      ? String(totalVariationStock)
      : String(raw.current_stock_qty || "").trim();

  const specifications = parseSpecifications(raw.specifications);
  const searchtags = parseList(raw.search_tags);
  const videoUrl = String(raw.video_url || "").trim();

  const formData = {
    status: statusValue,
    productName: String(raw.product_name || "").trim(),
    description: String(raw.description || "").trim(),
    shortDescription: String(raw.short_description || "").trim(),
    bundle: null,
    category: categoryOption,
    subCategory: subCategoryOption,
    subSubCategory: subSubCategoryOption,
    subSubSubCategory: subSubSubCategoryOption,
    brand: brandOption,
    productSKU: String(raw.sku || "").trim(),
    unit: normalizedUnit,
    searchtags,
    unitPrice: String(raw.unit_price || "").trim(),
    price_currency: priceCurrency,
    comparePrice: String(raw.compare_price || "").trim(),
    MinimumOrderQty: String(raw.minimum_order_qty || "1").trim(),
    CurrentStockQty: effectiveStock,
    DiscountAmount: discountType === "NONE" ? "" : String(raw.discount_amount || "").trim(),
    DiscountType: discountType,
    TaxAmount: String(raw.tax_amount || "0").trim(),
    taxType: "",
    TaxCalculation: taxCalculation,
    ShippingCost: freeShipping ? "0" : String(raw.shipping_cost || "").trim(),
    ShippingDays: String(raw.shipping_days || "").trim(),
    shippingCostMultiply: freeShipping ? false : parseBool(raw.shipping_cost_multiply, false),
    thumbnail: ImageService.extractImageName(thumbnailRaw) || thumbnailRaw,
    productImages: additionalImagesRaw
      .map((img) => ImageService.extractImageName(img) || img)
      .filter(Boolean),
    link: videoUrl,
    videoProvider: "YOUTUBE",
    youtubeLink: videoUrl,
    attributeValues: [],
    combinations,
    enableQuotation: parseBool(raw.enable_quotation, false),
    enableBuyNow: parseBool(raw.enable_buy_now, true),
    showStocks: parseBool(raw.show_stocks, true),
    freeShipping,
    ShippingMethod: normalizedMethods,
    processingFeeEnabled,
    processingFeeName,
    processingFee,
    specifications,
    NewProductBadge: newBadge,
    FeatureProduct: parseYN(raw.feature_product, "N"),
    ClearanceSale: parseYN(raw.clearance_sale, "N"),
    BadgeLabel: badgeLabel,
  };

  // Validate wholesale price separately if supplied
  const wholesaleRaw = String(raw.wholesale_price || "").trim();
  let wholesaleNum = null;
  if (wholesaleRaw !== "") {
    wholesaleNum = Number(wholesaleRaw.replaceAll(",", ""));
    const retailNum = Number(String(formData.unitPrice).replaceAll(",", ""));
    if (Number.isNaN(wholesaleNum) || wholesaleNum < 0) {
      extraErrors.push("Drop Shipping Price must be a valid non-negative number.");
    } else if (!Number.isNaN(retailNum) && retailNum > 0 && wholesaleNum > retailNum) {
      extraErrors.push("Drop Shipping Price cannot exceed Recommended Selling Price (market price).");
    }
  }

  const schemaErrors = [];
  try {
    await combinedProductSchema.validate(formData, { abortEarly: false });
  } catch (err) {
    if (err?.inner?.length) {
      err.inner.forEach((item) => {
        if (item.message) schemaErrors.push(item.message);
      });
    } else if (err?.message) {
      schemaErrors.push(err.message);
    }
  }

  const allErrors = Array.from(new Set([...extraErrors, ...schemaErrors]));

  let payload = null;
  if (allErrors.length === 0) {
    payload = masterProductChanges(formData, null);
    if (wholesaleNum !== null) {
      payload.wholesale = wholesaleNum;
    }
    if (videoUrl) {
      payload.videoUrl = videoUrl;
    }
  }

  const baseStatus = allErrors.length === 0 ? "READY" : "INVALID";

  return {
    id: `row-${rowNumber}`,
    rowNumber,
    formData,
    payload,
    baseErrors: allErrors,
    baseStatus,
    errors: allErrors,
    importStatus: baseStatus,
    apiError: "",
    preview: {
      title: formData.productName || "(Untitled)",
      sku: formData.productSKU || "—",
      categoryLabel: categoryOption?.label || raw.category || "—",
      subCategoryLabel: subCategoryOption?.label || raw.sub_category || "—",
      brandLabel: brandOption?.label || raw.brand || "—",
      wholesale: wholesaleNum !== null ? wholesaleNum : Number(String(formData.unitPrice).replaceAll(",", "")) || 0,
      retail: Number(String(formData.unitPrice).replaceAll(",", "")) || 0,
      stock: Number(effectiveStock) || 0,
      variationCount: combinations.length,
      thumbnailSrc: ImageService.getImage({ name: formData.thumbnail, type: "brand" }),
      additionalCount: formData.productImages.length,
    },
  };
}

function normalizeFingerprintSpecs(specs) {
  if (!Array.isArray(specs)) return [];
  return specs
    .map((s) => ({
      k: String(s?.specification ?? s?.name ?? s?.key ?? "").trim().toLowerCase(),
      v: String(s?.details ?? s?.value ?? "").trim().toLowerCase(),
    }))
    .filter((s) => s.k && s.v)
    .sort((a, b) => a.k.localeCompare(b.k) || a.v.localeCompare(b.v));
}

function normalizeFingerprintDetails(details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return null;
  }
  const discountType = String(details.DiscountType || "NONE").trim().toUpperCase();
  const freeShipping = Boolean(details.freeShipping);
  const processingFeeEnabled = Boolean(details.processingFeeEnabled);
  const newBadge = String(details.NewProductBadge || "N").trim().toUpperCase();

  return {
    subCategoryId: details.subCategory?.value != null ? String(details.subCategory.value) : "",
    subSubCategoryId: details.subSubCategory?.value != null ? String(details.subSubCategory.value) : "",
    subSubSubCategoryId: details.subSubSubCategory?.value != null ? String(details.subSubSubCategory.value) : "",
    brandId: details.brand?.value != null ? String(details.brand.value) : "",
    sku: String(details.productSKU || "").trim().toLowerCase(),
    unit: String(details.unit || "").trim().toLowerCase(),
    searchtags: (Array.isArray(details.searchtags) ? details.searchtags : [])
      .map((t) => String(t).trim().toLowerCase())
      .filter(Boolean)
      .sort(),
    priceCurrency: String(details.price_currency || "").trim().toUpperCase(),
    comparePrice: String(details.comparePrice || "").trim(),
    minimumOrderQty: Number(details.MinimumOrderQty || 1),
    discountType,
    discountAmount: discountType !== "NONE" ? Number(details.DiscountAmount || 0) : 0,
    taxCalculation: String(details.TaxCalculation || "INCLUDE").trim().toUpperCase(),
    taxAmount: Number(details.TaxAmount || 0),
    shippingMethod: (Array.isArray(details.ShippingMethod) ? details.ShippingMethod : [])
      .map((m) => String(m).trim())
      .filter(Boolean)
      .sort(),
    freeShipping,
    shippingCost: freeShipping ? 0 : Number(details.ShippingCost || 0),
    shippingDays: Number(details.ShippingDays || 0),
    shippingCostMultiply: Boolean(details.shippingCostMultiply),
    processingFeeEnabled,
    processingFeeName: processingFeeEnabled ? String(details.processingFeeName || "").trim().toLowerCase() : "",
    processingFee: processingFeeEnabled ? Number(details.processingFee || 0) : 0,
    enableBuyNow: Boolean(details.enableBuyNow ?? true),
    showStocks: Boolean(details.showStocks ?? true),
    enableQuotation: Boolean(details.enableQuotation ?? false),
    specifications: normalizeFingerprintSpecs(details.specifications),
    videoUrl: String(details.link || details.youtubeLink || "").trim(),
    newProductBadge: newBadge,
    badgeLabel: newBadge === "Y" ? String(details.BadgeLabel || "").trim().toUpperCase() : "",
    featureProduct: String(details.FeatureProduct || "N").trim().toUpperCase(),
    clearanceSale: String(details.ClearanceSale || "N").trim().toUpperCase(),
  };
}

/**
 * Builds a canonical JSON fingerprint matching the backend duplicate check so
 * identical product name + details are caught before upload.
 */
export function buildCatalogProductFingerprint(product) {
  if (!product || typeof product !== "object") return "";
  const details = product.details && typeof product.details === "object" ? product.details : null;
  const variants = (Array.isArray(product.variants) ? product.variants : [])
    .map((v) => String(v?.name || "").trim().toLowerCase())
    .filter(Boolean)
    .sort();

  const images = (Array.isArray(product.images) ? product.images : [])
    .map((img) => ImageService.extractImageName(img) || String(img || "").trim())
    .filter(Boolean);

  return JSON.stringify({
    title: String(product.title || "").trim().toLowerCase(),
    shortDescription: String(product.shortDescription ?? details?.shortDescription ?? "").trim(),
    description: String(product.description ?? "").trim(),
    categoryId:
      product.categoryId != null
        ? Number(product.categoryId)
        : details?.category?.value != null
        ? Number(details.category.value)
        : null,
    wholesale: Number(product.wholesale ?? 0),
    retail: Number(product.retail ?? product.suggestedRetail ?? 0),
    images,
    variants,
    details: normalizeFingerprintDetails(details),
  });
}

/**
 * Flags rows that duplicate an existing Central Catalog product or an earlier row
 * in the same CSV file (matching both name and product details).
 */
export function markDuplicateCatalogRows(rows = [], existingProducts = []) {
  const existingFingerprints = new Set(
    (Array.isArray(existingProducts) ? existingProducts : [])
      .map((item) => buildCatalogProductFingerprint(item))
      .filter(Boolean)
  );
  const seenInCsv = new Map();

  return rows.map((row) => {
    if (row.importStatus === "IMPORTED" || row.importStatus === "IMPORTING") {
      if (row.payload) {
        const fp = buildCatalogProductFingerprint(row.payload);
        if (fp && !seenInCsv.has(fp)) seenInCsv.set(fp, row.rowNumber);
      }
      return row;
    }

    if (!row.payload) {
      return {
        ...row,
        errors: row.baseErrors || row.errors || [],
        importStatus: row.baseStatus || "INVALID",
      };
    }

    const fingerprint = buildCatalogProductFingerprint(row.payload);

    if (existingFingerprints.has(fingerprint)) {
      return {
        ...row,
        errors: [
          "Duplicate: A product with the same name and details already exists in the Central Catalog.",
        ],
        importStatus: "DUPLICATE",
      };
    }

    if (seenInCsv.has(fingerprint)) {
      const firstRowNumber = seenInCsv.get(fingerprint);
      return {
        ...row,
        errors: [
          `Duplicate of row #${firstRowNumber} in this CSV (same product name and details).`,
        ],
        importStatus: "DUPLICATE",
      };
    }

    seenInCsv.set(fingerprint, row.rowNumber);

    return {
      ...row,
      errors: [],
      importStatus: row.importStatus === "FAILED" ? "FAILED" : "READY",
    };
  });
}
