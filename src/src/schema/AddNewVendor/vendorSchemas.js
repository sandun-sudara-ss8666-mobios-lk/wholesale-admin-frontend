import * as yup from 'yup';

export const vendorInformationSchema = yup.object().shape({
  f_name: yup.string().required('First Name is required'),
  l_name: yup.string().required('Last Name is required'),
  phone: yup.string().required('Phone is required'),
});

export const accountInformationSchema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match').required('Confirm Password is required'),
});

export const shopInformationSchema = yup.object().shape({
  shop_name: yup.string().required('Shop Name is required'),
  address_line1: yup.string().required('Address Line 1 is required'),
  address_line2: yup.string().required('Address Line 2 is required'),
  district: yup.string().required('District is required'),
  city: yup.string().required('City is required'),
  zip_code: yup.string().matches(/^\d+$/, 'Zip Code must be numeric').required('Zip Code is required'),
  shop_contact: yup.string().required('Shop Contact Number is required'),
});
