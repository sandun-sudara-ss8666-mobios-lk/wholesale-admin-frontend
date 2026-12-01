import * as yup from 'yup';

const subCategorySchema = yup.object().shape({
  subCategoryName: yup
    .string()
    .required('Sub Category Name is required'), // Validation for subCategoryName

  mainCategory: yup
    .string()
    .required('Main Category is required'), // Validation for mainCategory

  priority: yup
    .string()
    .optional() // No validation needed for priority, can be optional
});

export default subCategorySchema;
