import { combinedProductSchema } from "../schema/AddProduct/combinedProductSchema";

// Test function to validate form data and show detailed errors
export const testFormValidation = async (formData) => {
  try {
    await combinedProductSchema.validate(formData, { abortEarly: false });
    console.log("✅ Validation passed!");
    return { isValid: true, errors: [] };
  } catch (error) {
    console.log("❌ Validation failed:");

    const errors = {};
    if (error.inner) {
      error.inner.forEach((err) => {
        errors[err.path] = {
          message: err.message,
          value: err.value,
        };
        console.log(
          `- ${err.path}: ${err.message} (current value: "${err.value}")`
        );
      });
    }

    return { isValid: false, errors };
  }
};

// Sample valid form data for testing
export const sampleValidFormData = {
  productName: "Test Product",
  productType: "2",
  description: "Test description",
  shortDescription: "Test short description",
  category: { value: "1", label: "Test Category" },
  subCategory: { value: "1", label: "Test Sub Category" },
  subSubCategory: null,
  subSubSubCategory: null,
  brand: { value: "1", label: "Test Brand" },
  productSKU: "SKU123",
  unit: "pcs",
  searchtags: ["test"],
  unitPrice: "100.00",
  MinimumOrderQty: "1",
  CurrentStockQty: "10",
  DiscountAmount: "",
  DiscountType: "NONE",
  TaxAmount: "0",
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

// Test with problematic data
export const sampleInvalidFormData = {
  productName: "",
  productType: "",
  description: "",
  shortDescription: "",
  category: null,
  subCategory: null,
  DiscountAmount: "",
  DiscountType: "",
  TaxAmount: "",
  TaxCalculation: "",
  // ... other fields
};

// Sample with discount applied
export const sampleFormDataWithDiscount = {
  ...sampleValidFormData,
  DiscountAmount: "10",
  DiscountType: "PERCENT",
};

export const sampleFormDataWithFlatDiscount = {
  ...sampleValidFormData,
  DiscountAmount: "50",
  DiscountType: "FLAT",
};

// Usage:
// testFormValidation(sampleValidFormData);
// testFormValidation(sampleInvalidFormData);
// testFormValidation(sampleFormDataWithDiscount);
// testFormValidation(sampleFormDataWithFlatDiscount);
