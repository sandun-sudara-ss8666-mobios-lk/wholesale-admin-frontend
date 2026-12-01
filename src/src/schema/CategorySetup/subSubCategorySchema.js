import * as yup from 'yup';

const subSubCategorySchema = yup.object().shape({
  subSubCategoryName: yup.string().required('Sub Sub Category Name is required'),
  mainCategory: yup.string().required('Main Category is required'),
  subCategory: yup.string().required('Sub Category is required'),
  priority: yup.string().nullable(),
});

export default subSubCategorySchema;

