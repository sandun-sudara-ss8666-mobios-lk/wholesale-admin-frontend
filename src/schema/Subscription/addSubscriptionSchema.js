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
      "Subscription Duration must be a non-negative integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num >= 0;
      },
    ),

  SubscriptionPrice: yup
    .mixed()
    .required("Subscription Price is required")
    .test(
      "is-positive-number",
      "Subscription Price must be a valid non-negative number",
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
      "Remainder Day Count must be a non-negative integer",
      (value) => {
        if (!value) return true; // Let required handle empty
        const num = Number(value);
        return !isNaN(num) && Number.isInteger(num) && num >= 0;
      },
    ),


  VerifiedBadge: yup.boolean(),
  RequestQuotationAvailability: yup.boolean(),
  StoreAvailable: yup.boolean(),
  IsActive: yup.boolean(),
  SmsEnabled: yup.boolean().default(false),
  SmsIncludedCredits: yup.mixed().when("SmsEnabled", {
    is: true,
    then: schema => schema.required("Included SMS credits is required").test(
      "sms-credits", "Enter a whole number from 0 to 2,147,483,647",
      value => /^\d+$/.test(String(value)) && Number(value) <= 2147483647,
    ),
    otherwise: schema => schema.strip(),
  }),
  SmsDisplayText: yup.string().when("SmsEnabled", {
    is: true,
    then: schema => schema.trim().max(255, "Display text must be 255 characters or fewer").default(""),
    otherwise: schema => schema.strip(),
  }),
  SmsBundleTopups: yup.boolean().when("SmsEnabled", {
    is: true,
    then: schema => schema.default(false),
    otherwise: schema => schema.strip(),
  }),
});

export default addSubscriptionSchema;
