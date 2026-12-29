import * as yup from 'yup';

const bundleSchema = yup.object({
  BundleName: yup
    .string()
    .required('Bundle Name is required')
    .matches(
      /^(?! )[A-Za-z0-9\s]+(?<! )$/,
      'Bundle Name must contain only letters, numbers and spaces, and cannot start or end with spaces'
    )
    .min(3, 'Bundle Name must be at least 3 characters')
    .max(50, 'Bundle Name must be less than or equal to 50 characters')
    .trim(),

  BundleDuration: yup
    .mixed()
    .required('Bundle Duration is required')
    .test('is-positive-integer', 'Bundle Duration must be a positive integer', (value) => {
      if (value === undefined || value === null || value === '') return false;
      const num = Number(value);
      return !isNaN(num) && Number.isInteger(num) && num > 0;
    }),

  BundlePrice: yup
    .mixed()
    .required('Bundle Price is required')
    .test('is-positive-number', 'Bundle Price must be a valid positive number', (value) => {
      if (value === undefined || value === null || value === '') return false;
      const numericValue = typeof value === 'number' ? value : Number(String(value).replace(/,/g, ''));
      return !isNaN(numericValue) && numericValue > 0;
    }),

  BundleColor: yup
    .string()
    .required('Bundle Color is required'),

  BundleOptions: yup
    .array()
    .of(yup.string()),

  ProductCount: yup
    .mixed()
    .when('BundleOptions', {
      is: (options) => options && options.includes('product_count'),
      then: (schema) => schema
        .required('Product Count is required')
        .test('is-positive-integer', 'Product Count must be a positive integer', (value) => {
          if (value === undefined || value === null || value === '') return false;
          const num = Number(value);
          return !isNaN(num) && Number.isInteger(num) && num > 0;
        }),
      otherwise: (schema) => schema.notRequired(),
    }),

  BannerCount: yup
    .mixed()
    .when('BundleOptions', {
      is: (options) => options && options.includes('banner_count'),
      then: (schema) => schema
        .required('Banner Count is required')
        .test('is-positive-integer', 'Banner Count must be a positive integer', (value) => {
          if (value === undefined || value === null || value === '') return false;
          const num = Number(value);
          return !isNaN(num) && Number.isInteger(num) && num > 0;
        }),
      otherwise: (schema) => schema.notRequired(),
    }),

  FeatureProductCount: yup
    .mixed()
    .when('BundleOptions', {
      is: (options) => options && options.includes('feature_product_count'),
      then: (schema) => schema
        .required('Feature Product Count is required')
        .test('is-positive-integer', 'Feature Product Count must be a positive integer', (value) => {
          if (value === undefined || value === null || value === '') return false;
          const num = Number(value);
          return !isNaN(num) && Number.isInteger(num) && num > 0;
        }),
      otherwise: (schema) => schema.notRequired(),
    }),

  SmsCreditCount: yup.mixed().when('BundleOptions', {
    is: (options) => options && options.includes('sms_credit_count'),
    then: (schema) => schema.required('SMS Credits is required').test('is-positive-integer', 'SMS Credits must be a positive integer', value => Number.isInteger(Number(value)) && Number(value) > 0),
    otherwise: (schema) => schema.notRequired(),
  }),

  isQuotationEnabled: yup.boolean(),
  isSearchPriorityEnabled: yup.boolean(),
});

export default bundleSchema;

