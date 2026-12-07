import * as yup from "yup";

const positiveNumberRegex = /^[+]?([1-9]\d*|0)(\.\d+)?$/;
const positiveNumberRegex2 = /^(?!0+(\.0+)?$)\d+(\.\d+)?$/;
const unitPriceRegex = /^(?=.*\d)^(\d{1,3}(,\d{3})*|\d+)(\.\d{1,2})?$/;

export const combinedProductSchema = yup.object().shape({
  // Basic product info
  productName: yup.string().required("Product Name is required"),
  productType: yup.string().required("Product Type is required"),
  description: yup.string().optional(),
  shortDescription: yup.string().required("Short Description is required"),

  // General setup
  category: yup
    .object()
    .shape({
      value: yup.string().required("Category is required"),
      label: yup.string(),
    })
    .nullable()
    .required("Category is required"),

  subCategory: yup
    .object()
    .shape({
      value: yup.string().required("Sub Category is required"),
      label: yup.string(),
    })
    .nullable()
    .required("Sub Category is required"),

  subSubCategory: yup
    .object()
    .shape({
      value: yup.string(),
      label: yup.string(),
    })
    .nullable(),

  subSubSubCategory: yup
    .object()
    .shape({
      value: yup.string(),
      label: yup.string(),
    })
    .nullable(),

  BadgeLabel: yup.string().when("NewProductBadge", {
    is: "Y",
    then: (schema) => schema.required("Badge Label is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  brand: yup
    .object()
    .shape({
      value: yup.string(),
      label: yup.string(),
    })
    .nullable()
    .when("productType", {
      is: "2",
      then: (schema) => schema.required("Brand is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  productSKU: yup.string().when("productType", {
    is: "2",
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.notRequired(),
  }),

  unit: yup.string().when("productType", {
    is: "2",
    then: (schema) => schema.required("Unit is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  searchtags: yup
    .array()
    .of(yup.string())
    .test(
      "max-total-length",
      "Total tag characters must be 100 or fewer",
      (tags) => {
        if (!tags) return true;
        const totalLength = tags.reduce((sum, tag) => sum + tag.length, 0);
        return totalLength <= 100;
      }
    )
    .optional(),

  // Pricing
  unitPrice: yup
    .string()
    .matches(
      unitPriceRegex,
      "Unit Price must be a positive number and can include commas"
    )
    .required("Unit Price is required"),

  MinimumOrderQty: yup.string().when("productType", {
    is: "2",
    then: (schema) =>
      schema
        .required("Minimum Order Qty is required")
        .matches(positiveNumberRegex, "Must be a positive number")
        .test("is-greater-than-zero", "Must be greater than zero", (value) => {
          if (value) {
            return parseInt(value, 10) > 0;
          }
          return true;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),

  CurrentStockQty: yup.string().when("productType", {
    is: "2",
    then: (schema) =>
      schema
        .required("Current Stock Quantity is required")
        .matches(positiveNumberRegex, "Must be positive number")
        .test("is-greater-than-zero", "Must be greater than zero", (value) => {
          if (value) {
            return parseInt(value, 10) > 0;
          }
          return true;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),

  DiscountAmount: yup
    .string()
    .nullable()
    .when("DiscountType", {
      is: (value) => value && value !== "NONE",
      then: (schema) =>
        schema
          .required("Discount Amount is required")
          .test(
            "is-valid-discount",
            "Must be a valid positive number",
            function (value) {
              if (!value || value === "") return false;
              const num = parseFloat(value);
              return !isNaN(num) && num > 0;
            }
          )
          .test(
            "discount-type-validation",
            "Invalid discount amount for selected type",
            function (value) {
              const discountType = this.parent.DiscountType;
              const unitPrice = this.parent.unitPrice;
              const discountNum = parseFloat(value || "0");

              if (discountType === "PERCENT") {
                return discountNum > 0 && discountNum <= 100;
              } else if (discountType === "FLAT") {
                const unitPriceNum = parseFloat(
                  unitPrice?.replace(/,/g, "") || "0"
                );
                return discountNum > 0 && discountNum < unitPriceNum;
              }
              return true;
            }
          ),
      otherwise: (schema) =>
        schema
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),
    }),

  DiscountType: yup
    .string()
    .oneOf(["NONE", "PERCENT", "FLAT"], "Invalid discount type")
    .default("NONE"),

  TaxAmount: yup
    .string()
    .test(
      "is-valid-tax",
      "Tax Amount must be a valid number between 0 and 100",
      function (value) {
        if (!value && value !== "0") return false;
        const num = parseFloat(value);
        return !isNaN(num) && num >= 0 && num <= 100;
      }
    )
    .required("Tax Amount is required"),

  TaxCalculation: yup
    .string()
    .oneOf(["INCLUDE", "EXCLUDE"], "Invalid tax calculation type")
    .default("INCLUDE"),

  ShippingMethod: yup
    .array()
    .of(yup.string())
    .when("productType", {
      is: "2",
      then: (schema) =>
        schema
          .min(1, "At least one shipping method must be selected")
          .required("Shipping Method is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  ShippingCost: yup
    .string()
    .when(
      ["ShippingMethod", "freeShipping", "productType"],
      ([shippingMethod, freeShipping, productType], schema) => {
        if (productType !== "2") {
          return schema.notRequired();
        }

        const isShippingAvailable =
          shippingMethod && shippingMethod.includes("ShippingAvailable");

        if (freeShipping) {
          return schema
            .required(
              "Shipping Cost is required when Free Shipping is selected"
            )
            .oneOf(
              ["0", "0.00"],
              "Shipping cost must be 0 when Free Shipping is selected"
            );
        }

        if (isShippingAvailable) {
          return schema
            .required("Shipping Cost is required")
            .matches(
              positiveNumberRegex2,
              "Shipping cost must be a positive number"
            );
        }

        return schema.notRequired();
      }
    ),

  ShippingDays: yup
    .string()
    .when(
      ["ShippingMethod", "productType"],
      ([shippingMethod, productType], schema) => {
        if (productType !== "2") {
          return schema.notRequired();
        }

        const isShippingAvailable =
          shippingMethod && shippingMethod.includes("ShippingAvailable");

        if (isShippingAvailable) {
          return schema
            .required("Shipping Days is required")
            .matches(positiveNumberRegex, "Must be a positive number");
        }

        return schema.notRequired();
      }
    ),

  processingFeeEnabled: yup.boolean().default(true),

  processingFeeName: yup.string().when("processingFeeEnabled", {
    is: true,
    then: (schema) => schema.trim().required("Processing fee name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  processingFee: yup.string().when("processingFeeEnabled", {
    is: true,
    then: (schema) =>
      schema
        .required("Processing fee is required")
        .matches(positiveNumberRegex2, "Processing fee must be a positive number"),
    otherwise: (schema) => schema.notRequired(),
  }),

  // Media
  thumbnail: yup.string().required("Product Thumbnail is required"),
  videoProvider: yup.string().default("YOUTUBE"),
  link: yup.string().optional().nullable(),
  youtubeLink: yup.string().optional().nullable(),

  // Product variations (only for product type 2)
  combinations: yup.array().when("productType", {
    is: "2",
    then: (schema) =>
      schema.of(
        yup.object().shape({
          image: yup.string().required("Image is required"),
          price: yup
            .string()
            .required("Price is required")
            .matches(positiveNumberRegex, "Price must be a positive number"),
          stock: yup
            .string()
            .required("Stock is required")
            .matches(positiveNumberRegex, "Stock must be a positive number"),
        })
      ),
    otherwise: (schema) => schema.notRequired(),
  }),

  // Optional fields
  bundle: yup.mixed().nullable(),
  enableQuotation: yup.boolean(),
  enableBuyNow: yup.boolean(),
  showStocks: yup.boolean(),
  freeShipping: yup.boolean(),
  shippingCostMultiply: yup.boolean(),
  productImages: yup.array().of(yup.string()),
  attributeValues: yup.array(),
  specifications: yup.array(),
  NewProductBadge: yup.string(),
  FeatureProduct: yup.string(),
  ClearanceSale: yup.string(),
});

export const masterProductSchema = combinedProductSchema.shape({
  dropshipPrice: yup
    .string()
    .required("Drop Ship Price is required")
    .matches(
      unitPriceRegex,
      "Drop Ship Price must be a positive number and can include commas"
    )
    .test(
      "is-greater-than-zero",
      "Drop Ship Price must be greater than zero",
      (value) => {
        if (!value) return true;
        return parseFloat(String(value).replace(/,/g, "")) > 0;
      }
    )
    .test(
      "not-exceed-market-price",
      "Drop Ship Price cannot exceed Market Price",
      function (value) {
        if (!value) return true;
        const dropshipNum = parseFloat(String(value).replace(/,/g, ""));
        const marketRaw = this.parent.unitPrice;
        if (!marketRaw) return true;
        const marketNum = parseFloat(String(marketRaw).replace(/,/g, ""));
        if (Number.isNaN(dropshipNum) || Number.isNaN(marketNum) || marketNum <= 0) {
          return true;
        }
        return dropshipNum <= marketNum;
      }
    ),
  unitPrice: yup
    .string()
    .required("Market Price is required")
    .matches(
      unitPriceRegex,
      "Market Price must be a positive number and can include commas"
    )
    .test(
      "is-greater-than-zero",
      "Market Price must be greater than zero",
      (value) => {
        if (!value) return true;
        return parseFloat(String(value).replace(/,/g, "")) > 0;
      }
    ),
});
