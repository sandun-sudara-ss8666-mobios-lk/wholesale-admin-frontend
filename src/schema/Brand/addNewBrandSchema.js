import * as yup from 'yup';

const addNewBrandSchema = yup.object().shape({
  brandName: yup
    .string()
    .required('Brand Name is required'), 

  imageAltText: yup
    .string()
    .optional(), 

  image: yup
    .mixed()
    .test('fileSize', 'File size should not exceed 2MB', (value) => {
      return !value || value.size <= 2 * 1024 * 1024; 
    })
    .test('fileFormat', 'Unsupported file format. Only JPG, PNG, and JPEG are allowed', (value) => {
      return !value || ['image/jpeg', 'image/png', 'image/jpg'].includes(value.type);
    }), 
});

export default addNewBrandSchema;
