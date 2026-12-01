// BasicInformationSchema.js
import * as yup from 'yup';

export const BasicInformationSchema = yup.object().shape({
  f_name: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, 'First name must contain only letters')
    .required('First name is required'),

  l_name: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, 'Last name must contain only letters')
    .required('Last name is required'),

  email_address: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),

  phone_number: yup
    .string()
    .matches(/^[0-9]+$/, 'Phone number must contain only numbers')
    .min(10, 'Phone number must be at least 10 digits')
    .max(11, 'Phone number cannot exceeds 11 digits')
    .required('Phone number is required'),
});