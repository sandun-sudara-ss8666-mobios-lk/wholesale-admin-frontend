import * as yup from 'yup';
import { displayCurrencies } from '../../utils/displayCurrencies.js';

export const shopInformationSchema = yup.object().shape({
    display_currency: yup.string().required('Select a currency')
      .oneOf(displayCurrencies.map(({ code }) => code), 'Select a supported currency'),

    name: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, 'Shop name must contain only letters')
    .required('Shop name is required'),

    // business_type: yup
    // .string()
    // .matches(/^[A-Za-z\s]+$/, 'Shop name must contain only letters'),
    
    // br_number: yup
    // .string()
    // .matches(/^[A-Za-z\s]+$/, 'Shop name must contain only letters'),

    business_type: yup
    .string()
    .nullable()
    .transform((value) => (value === '' ? null : value))
    .matches(/^[A-Za-z\s]+$/, {
      message: 'Business type must contain only letters',
      excludeEmptyString: true,
    }),

  br_number: yup
    .string()
    .nullable()
    .transform((value) => (value === '' ? null : value))
    .matches(/^[A-Za-z0-9\s\-]+$/, {
      message: 'BR number must contain only letters, numbers, or hyphens',
      excludeEmptyString: true,
    }),

    address_line1: yup
    .string()
    .required('Shop Address Line 1 is required')
    // Check the first character is not a special character
    .matches(/^[a-zA-Z0-9]/, 'First character must be a letter or number')
    // Check the last character is not a special character
    .matches(/[a-zA-Z0-9]$/, 'Last character must be a letter or number')
    // Ensure no special character at the beginning or end
    .matches(
      /^(?![.,/ -#]).*(?![.,/ -#])$/,
      'Special characters (.,,, /, -, #) cannot be the first or last character'
    ),
  

    address_line2: yup
    .string()
    .required('Shop Address Line 1 is required')
    // Check the first character is not a special character
    .matches(/^[a-zA-Z0-9]/, 'First character must be a letter or number')
    // Check the last character is not a special character
    .matches(/[a-zA-Z0-9]$/, 'Last character must be a letter or number')
    // Ensure no special character at the beginning or end
    .matches(
      /^(?![.,/ -#]).*(?![.,/ -#])$/,
      'Special characters (.,,, /, -, #) cannot be the first or last character'
    ),

    city: yup
    .string()
    .required('City is required'),

    district: yup
    .string()
    .required('District is required'),

    zip_code: yup
    .string()
    .required('Postal Code is required'),

    contact: yup
    .string()
    .matches(/^[0-9]+$/, 'Phone number must contain only numbers')
    .min(10, 'Phone number must be at least 10 digits')
    .max(11, 'Phone number cannot exceeds 11 digits')
    .required('Phone number is required'),

    description: yup
    .string()
    .max(200, 'Short Description can be at most 200 characters')
    .required('Short Description is required'),

    delivery_districts: yup
    .array()
    .of(yup.mixed())
    .min(1, 'Product Delivery Coverage is required')
    .required('Product Delivery Coverage is required'),


    // about_us: yup
    // .string()
    // .required('About Us is required')
    // .test('not-empty', 'About Us is required', value =>
    //     value && value.replace(/<[^>]*>/g, '').trim().length > 0
    // ),

    // contact_us: yup
    // .string()
    // .required('Contact Us is required')
    // .test('not-empty', 'Contact Us is required', value =>
    //     value && value.replace(/<[^>]*>/g, '').trim().length > 0
    // ),

    // branch_network: yup
    // .string()
    // .optional(),

});
