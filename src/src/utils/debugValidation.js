// Test script to help debug validation issues
// You can run this in your browser console to test form validation

// Sample test data that should pass validation
const testFormData = {
  productName: "Test Product",
  productType: "2", // Product type 2 for physical product
  description: "Test description",
  shortDescription: "Test short description",
  category: { value: "1", label: "Test Category" },
  subCategory: { value: "1", label: "Test Sub Category" },
  subSubCategory: null,
  subSubSubCategory: null,
  brand: { value: "1", label: "Test Brand" },
  productSKU: "SKU123",
  unit: "pcs",
  searchtags: ["test", "product"],
  unitPrice: "100.00",
  MinimumOrderQty: "1",
  CurrentStockQty: "10",
  DiscountAmount: "0",
  DiscountType: "NONE",
  TaxAmount: "10",
  TaxCalculation: "INCLUDE",
  ShippingMethod: ["ShippingAvailable"],
  ShippingCost: "10.00",
  ShippingDays: "3",
  thumbnail: "test-thumbnail.jpg",
  productImages: [],
  link: "",
  attributeValues: [],
  combinations: [],
  specifications: [],
  enableQuotation: false,
  enableBuyNow: true,
  showStocks: true,
  freeShipping: false,
  shippingCostMultiply: false,
  bundle: null,
  NewProductBadge: "N",
  FeatureProduct: "N",
  ClearanceSale: "N",
  BadgeLabel: "",
};

console.log("Use this test data to check validation:", testFormData);
