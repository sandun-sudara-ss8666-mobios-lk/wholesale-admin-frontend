import { combinedProductSchema } from "../schema/AddProduct/combinedProductSchema";

// Quick test to validate the discount logic
const testDiscountValidation = async () => {
  console.log("Testing discount validation...");

  // Test 1: DiscountType = "NONE", DiscountAmount = ""
  const test1 = {
    productName: "Test Product",
    productType: "2",
    shortDescription: "Test",
    category: { value: "1", label: "Test" },
    subCategory: { value: "1", label: "Test" },
    unitPrice: "100.00",
    DiscountType: "NONE",
    DiscountAmount: "",
    TaxAmount: "0",
    TaxCalculation: "INCLUDE",
    thumbnail: "test.jpg",
    brand: { value: "1", label: "Test" },
    unit: "pcs",
    MinimumOrderQty: "1",
    CurrentStockQty: "10",
    ShippingMethod: ["ShippingAvailable"],
    ShippingCost: "10",
    ShippingDays: "3",
  };

  try {
    await combinedProductSchema.validate(test1, { abortEarly: false });
    console.log('✅ Test 1 passed: DiscountType=NONE, DiscountAmount=""');
  } catch (error) {
    console.log("❌ Test 1 failed:", error.errors);
  }

  // Test 2: DiscountType = "PERCENT", DiscountAmount = "10"
  const test2 = {
    ...test1,
    DiscountType: "PERCENT",
    DiscountAmount: "10",
  };

  try {
    await combinedProductSchema.validate(test2, { abortEarly: false });
    console.log('✅ Test 2 passed: DiscountType=PERCENT, DiscountAmount="10"');
  } catch (error) {
    console.log("❌ Test 2 failed:", error.errors);
  }

  // Test 3: DiscountType = "PERCENT", DiscountAmount = ""
  const test3 = {
    ...test1,
    DiscountType: "PERCENT",
    DiscountAmount: "",
  };

  try {
    await combinedProductSchema.validate(test3, { abortEarly: false });
    console.log(
      '❌ Test 3 should fail: DiscountType=PERCENT, DiscountAmount=""'
    );
  } catch (error) {
    console.log("✅ Test 3 correctly failed:", error.errors);
  }
};

// Run in browser console:
// testDiscountValidation();

export { testDiscountValidation };
