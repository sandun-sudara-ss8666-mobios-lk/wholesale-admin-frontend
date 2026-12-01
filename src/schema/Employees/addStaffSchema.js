import * as yup from 'yup';

const addStaffSchema = yup.object().shape({
 fullName: yup
 .string()
 .matches(/^[A-Za-z\s]+$/, 'Full Name must contain only letters')
 .required('Full Name is required'),

  userLevel: yup
  .string()
  .required('User level is required'),

  userEmail: yup
    .string()
    .required('Email is required')
    .email('Invalid email format'),

  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(20, 'Password must not exceed 20 characters'),

  retypePassword: yup
    .string()
    .required("Please retype your password")
    .oneOf([yup.ref("password")], "Passwords must match"),

  userPriority: yup
      .object()
      .test(
        'at-least-one-priority',
        'At least one priority must be selected',
        (value) => {
          return Object.values(value).some((v) => v === true);
        }
      ),

  mobileNumber: yup
    .string()
    .test('valid-phone-number', function (value) {
      const trimmedValue = (value ?? '').trim();
      if (trimmedValue === '' || trimmedValue === '94') {
        return this.createError({ message: 'Phone number is required.' });
      }
      if (!/^94[0-9]{9}$/.test(trimmedValue)) {
        return this.createError({
          message: 'Invalid phone number. Must be +94 followed by 9 digits.',
        });
      }
      return true;
    }),
});

export default addStaffSchema;