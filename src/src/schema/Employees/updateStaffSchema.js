import * as yup from 'yup';
import { isValidEmail } from '../../utils/validationHelper.js';

const updateStaffSchema = yup.object().shape({
 fullName: yup.string()
  .required('Full name is required')
  .min(3, 'Full name must be at least 3 characters')
  .max(50, 'Full name must not exceed 50 characters')
  .matches(/^[a-zA-Z]+(?: [a-zA-Z]+)*$/, 'Full name can only contain letters and spaces in the middle')
  .transform((value, originalValue) => originalValue.trim()),
    
  userLevel: yup.string()
    .required('User level is required'),
    
  userEmail: yup.string()
    .required('Email is required')
    .test('valid-email', 'Invalid email format', (value) => isValidEmail(value))
    .max(50, 'Email must not exceed 50 characters'),

    userPriority: yup.object().test(
        'at-least-one-priority',
        'At least one priority must be selected',
        (value) => {
          return Object.values(value).some((v) => v === true);
        }
      ),
});

export default updateStaffSchema;