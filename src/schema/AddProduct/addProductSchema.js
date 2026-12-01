import * as yup from "yup";

const positiveNumberRegex = /^[+]?([1-9]\d*|0)(\.\d+)?$/;
const positiveNumberRegex2 = /^(?!0+(\.0+)?$)\d+(\.\d+)?$/; // Matches positive numbers, including decimals but not zero
const unitPriceRegex = /^(?=.*\d)^(\d{1,3}(,\d{3})*|\d+)(\.\d{1,2})?$/;

export const addNewProductSchema = yup.object().shape({
  productName: yup.string().required("Product Name is required"),

  productType: yup.string().required("Product Type is required"),

  description: yup.string().optional(),

  shortDescription: yup.string().required("Short Description is required"),
});

export const generalSetupSchema = yup.object().shape({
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
    then: (schema) => schema.required("Badge Lable is required"),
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

  productSKU: yup.string().optional(),

  unit: yup.string().when("productType", {
    is: "2",
    then: (schema) => schema.required("Unit is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  //searchtags: yup.string().optional(),

  // searchtags: yup.array().of(yup.string()).optional(), //to work with multiple tags // or use `.nullable()` if it can be null
  // searchtags: yup
  //   .array()
  //   .of(yup.string())
  //   .optional(),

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
});

export const pricingAndOthersSchema = yup.object().shape({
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

  // DiscountAmount: yup
  // .string()
  // .when('DiscountType', {
  //       is: 'NONE',
  //       then: (schema) => schema.notRequired(),
  //       otherwise: (schema) =>
  //         schema
  //           .required('Discount Amount is required')
  //           .matches(positiveNumberRegex, 'Must be a positive number')
  //           .when('DiscountType', {
  //             is: 'PERCENT',
  //             then: (schema) =>
  //               schema.test(
  //                 'percent-range',
  //                 'Must be between 0% and 100%',
  //                 (value) => Number(value) <= 100
  //               ),
  //           }),
  //     }),
  DiscountAmount: yup.string().when("DiscountType", (discountType, schema) => {
    if (discountType == "NONE") {
      return schema.notRequired();
    } else {
      return schema
        .required("Discount Amount is required")
        .matches(positiveNumberRegex2, "Must be a positive number")
        .when("unitPrice", (unitPrice, schema) => {
          if (discountType === "PERCENT") {
            return schema.test(
              "percent-range",
              "Must be between 0% and 100%",
              (value) => Number(value) <= 100
            );
          } else {
            return schema.test(
              "flat-less-than-unit-price",
              "Discount must be less than Unit Price",
              function (value) {
                const unitPriceNum = parseFloat(
                  this.parent.unitPrice?.replace(/,/g, "") || "0"
                );
                const discountNum = parseFloat(value || "0");
                return discountNum < unitPriceNum;
              }
            );
          }
          return schema;
        });
    }
  }),

  DiscountType: yup.string().required("Discount Type is required"),

  TaxAmount: yup
    .string()
    .matches(positiveNumberRegex, "Tax Amount must be a positive number")
    .required("Tax Amount is required")
    .test("is-percentage", "Tax Amount must be a percentage", function (value) {
      return parseFloat(value) <= 100;
    }),

  TaxCalculation: yup.string().required("Tax Calculation is required"),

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

  // ShippingCost: yup.string().when("ShippingMethod", {
  //   is: (methods) => methods && methods.includes("ShippingAvailable"),
  //   then: (schema) =>
  //     schema
  //       .required("Shipping Cost is required")
  //       .matches(
  //         positiveNumberRegex2,
  //         "Shipping cost must be a positive number"
  //       ),
  //   otherwise: (schema) => schema.notRequired(),
  // }),

  ShippingCost: yup
    .string()
    .when(
      ["ShippingMethod", "freeShipping"],
      ([shippingMethod, freeShipping], schema) => {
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

  ShippingDays: yup.string().when("ShippingMethod", {
    is: (methods) => methods && methods.includes("ShippingAvailable"),
    then: (schema) =>
      schema
        .required("Shipping Days is required")
        .matches(positiveNumberRegex, "Must be a positive number"),
    otherwise: (schema) => schema.notRequired(),
  }),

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

  // shippingCostMultiply: yup.boolean(),
});

export const productVariationSetupSchema = yup.object().shape({
  combinations: yup.array().of(
    yup.object().shape({
      //  variation: yup.string().required('Attribute Variation is required'),
      image: yup.string().required("Image is required"),
      price: yup
        .string()
        .required("Price is required")
        .matches(positiveNumberRegex, "Price must be a positive number"),
      // sku: yup.string().required('SKU is required'),
      stock: yup
        .string()
        .required("Stock is required")
        .matches(positiveNumberRegex, "Stock must be a positive number"),
    })
  ),
});

export const productThumbnailSchema = yup.object().shape({
  thumbnail: yup.string().required("Product Thumbnail is required"),
});

// export const uploadAdditionalImageSchema = yup.object().shape({
//   productImages: yup.array().of(
//     yup.object().shape({
//       name: yup.string().required('Image name is required'),
//     })
//   ),
// });

export const productVideoSchema = yup.object().shape({
  link: yup.string().optional().nullable(),
  videoProvider: yup.string().optional(),
  youtubeLink: yup.string().optional().nullable(),
});
