// Adapt catalog defaults to the product shape consumed by the existing edit panels.
export function catalogProductDetails(item) {
  const fields = item.details || {};
  const relation = option => option ? { id: option.value, name: option.label } : null;
  const combinations = item.variants.map(variant => {
    const saved = fields.combinations?.find(row => row.attributeVariation === variant.name);
    return { variation: variant.name, stock: variant.stock, price: saved?.price ?? item.retail,
      sku: saved?.sku || "", image: saved?.image || "" };
  });
  return {
    ...fields, name: item.title, description: item.description,
    short_description: item.shortDescription ?? fields.shortDescription ?? item.description,
    unit_price: item.sellingPrice ?? item.retail,
    dropship_price: item.wholesale ?? fields.dropshipPrice ?? "",
    price_currency: fields.price_currency ?? "LKR",
    product_type: { id: Number(fields.productType || 2) }, status: fields.status ?? 1,
    category: relation(fields.category) || { id: item.categoryId, name: String(item.categoryId ?? "") },
    sub_category: relation(fields.subCategory), sub_sub_category: relation(fields.subSubCategory),
    sub_sub_sub_category: relation(fields.subSubSubCategory), brand: relation(fields.brand),
    unit: fields.unit, sku: fields.productSKU, search_tag: fields.searchtags?.join(","),
    is_new_product: fields.NewProductBadge, badge_label: fields.BadgeLabel, is_featured: fields.FeatureProduct,
    is_stock_clearance: fields.ClearanceSale, minimum_order_qty: fields.MinimumOrderQty ?? 1,
    current_stock: item.stock, discount_type: fields.DiscountType ?? "NONE", discount: fields.DiscountAmount,
    tax: fields.TaxAmount, tax_model: fields.TaxCalculation, shipping_cost: fields.ShippingCost,
    shipping_days: fields.ShippingDays, free_shipping: fields.freeShipping,
    is_multiply_qty: fields.shippingCostMultiply, is_processing_fee: fields.processingFeeEnabled,
    processing_fee_name: fields.processingFeeName, processing_fee: fields.processingFee,
    is_shipping_available: fields.ShippingMethod?.includes("ShippingAvailable") ?? true,
    is_pickup_available: fields.ShippingMethod?.includes("PickupAvailable") ?? true,
    is_quotation_enabled: fields.enableQuotation, is_buy_enabled: fields.enableBuyNow ?? true,
    is_show_stock: fields.showStocks ?? true, video_url: item.videoUrl ?? (item.video_url || item.youtube_link || (Array.isArray(item.videos) && item.videos[0]) || fields.link || fields.youtubeLink || ""),
    image: item.images.slice(1).map(name => ({ name })), thumbnail: item.images[0] || "",
    bundleProducts: [], combination: combinations,
    attributeValue: (fields.attributeValues || []).flatMap(a => a.values.map(value => ({ attribute: { id: a.attributeId }, value }))),
    specifications: (fields.specifications || []).map(s => ({ name: s.specification, value: s.details })),
  };
}

export function catalogListingChanges(data) {
  return { title: data.productName, shortDescription: data.shortDescription ?? "", description: data.description ?? "",
    images: [data.thumbnail, ...(data.productImages || [])].filter(Boolean),
    sellingPrice: Number(String(data.unitPrice).replaceAll(",", "")),
    ...(data.videoUrl !== undefined ? { videoUrl: String(data.videoUrl || "").trim() } : {}) };
}

export function masterProductChanges(data, original) {
  const { sellingPrice, ...display } = catalogListingChanges(data);
  const variants = (data.combinations || []).map(row => ({ name: row.attributeVariation, stock: Number(row.stock) }));
  const stock = variants.length ? variants.reduce((sum, row) => sum + row.stock, 0) : Number(data.CurrentStockQty || 0);
  const masterDetails = { ...data };
  delete masterDetails.comparePrice;

  const hasDropshipPrice =
    data.dropshipPrice !== undefined &&
    data.dropshipPrice !== null &&
    String(data.dropshipPrice).trim() !== "";
  const wholesalePrice = hasDropshipPrice
    ? Number(String(data.dropshipPrice).replaceAll(",", ""))
    : null;

  const payload = { ...display, details: masterDetails, retail: sellingPrice, categoryId: Number(data.category.value) };
  if (wholesalePrice !== null && !Number.isNaN(wholesalePrice)) {
    payload.wholesale = wholesalePrice;
  } else if (!original) {
    payload.wholesale = sellingPrice;
  }
  if (!original || original.stock !== stock) payload.stock = stock;
  if (!original || JSON.stringify(original.variants) !== JSON.stringify(variants)) payload.variants = variants;
  return payload;
}
