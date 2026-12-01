import * as yup from "yup";

const addSubscriptionSchema = yup.object({
  SubscriptionName: yup
    .string()
    .required("Subscription Name is required")
    .min(3, "Subscription Name must be at least 3 characters")
    .max(50, "Subscription Name must be less than or equal to 50 characters")
    .test(
      "valid-format",
      "Subscription Name must contain only letters and spaces, and cannot start or end with spaces",
      (value) => {
        if (!value) return true; // Let required handle empty
        return /^(?! )[A-Za-z\s]+(?<! )$/.test(value);
      },
    ),

  SubscriptionDuration: yup
    .string()
    .required("Subscription Duration is required")
    .test(
      "is-positive-integer",
      "Subscription Duration must be a positive integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  SubscriptionPrice: yup
    .mixed()
    .required("Subscription Price is required")
    .test(
      "is-positive-number",
      "Subscription Price must be a valid positive number",
      (value) => {
        if (
          value === undefined ||
          value === null ||
          value === "" ||
          Number.isNaN(value)
        )
          return false;
        const numericValue =
          typeof value === "number"
            ? value
            : Number(String(value).replace(/,/g, ""));
        return !isNaN(numericValue) && numericValue > 0;
      },
    ),

  SetupPrice: yup
    .mixed()
    .required("Setup Price is required")
    .test(
      "is-non-negative-number",
      "Setup Price must be a valid non-negative number",
      (value) => {
        if (
          value === undefined ||
          value === null ||
          value === "" ||
          Number.isNaN(value)
        )
          return false;
        const numericValue =
          typeof value === "number"
            ? value
            : Number(String(value).replace(/,/g, ""));
        return !isNaN(numericValue) && numericValue >= 0;
      },
    ),

  ProductCount: yup
    .string()
    .required("Product Count is required")
    .test(
      "is-positive-integer",
      "Product Count must be a positive integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  ServiceCount: yup
    .string()
    .required("Service Count is required")
    .test(
      "is-positive-integer",
      "Service Count must be a positive integer",
      (value) => {
        if (!value) return true;
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  BannerCount: yup
    .string()
    .required("Banner Count is required")
    .test(
      "is-positive-integer",
      "Banner Count must be a positive integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  FeaturedProductCount: yup
    .string()
    .required("Featured Product Count is required")
    .test(
      "is-positive-integer",
      "Featured Product Count must be a positive integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  GracePeriod: yup
    .string()
    .required("Grace Period is required")
    .test(
      "is-non-negative-integer",
      "Grace Period must be a non-negative integer",
      (value) => {
        if (!value && value !== "0") return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num >= 0;
      },
    ),

  RemainderDayCount: yup
    .string()
    .required("Remainder Day Count is required")
    .test(
      "is-positive-integer",
      "Remainder Day Count must be a positive integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  NewArrivalProductCount: yup
    .string()
    .required("New Arrival Product Count is required")
    .test(
      "is-positive-integer",
      "New Arrival Product Count must be a positive integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num > 0;
      },
    ),

  VerifiedBadge: yup.boolean(),
  RequestQuotationAvailability: yup.boolean(),
  StoreAvailable: yup.boolean(),
  IsActive: yup.boolean(),
});

export default addSubscriptionSchema;
