import * as yup from 'yup';

const subSubCategorySchema = yup.object().shape({
  subSubSubCategoryName: yup.string().required('Sub Sub Sub Category Name is required'),
  mainCategory: yup.string().required('Main Category is required'),
  subSubCategory: yup.string().required('Sub Sub Category is required'),
  subCategory: yup.string().required('Sub Category is required'),
  priority: yup.string().nullable(),
});

export default subSubCategorySchema;

