// BasicInformationSchema.js
import * as yup from 'yup';

export const VendorEmailChangeSchema = yup.object().shape({

  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),

  phone: yup
    .string()
    .matches(/^[0-9]+$/, 'Phone number must contain only numbers')
    .length(11, 'Phone number must be exactly 11 digits')
    .required('Phone number is required'),
});