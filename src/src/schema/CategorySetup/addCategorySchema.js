import * as Yup from 'yup';

const addCategorySchema = Yup.object().shape({
  CategoryName: Yup.string()
    .matches(/^[a-zA-Z\s]+$/, "Category name can only contain letters and numbers")
    .required("Category name is required"),
  AddCategory: Yup.string(), // Optional field
  CategoryLogo: Yup.mixed().when("existingImage", {
    is: (existingImage) => !existingImage,
    then: (schema) => schema.required("Category logo is required"),
    otherwise: (schema) => schema.notRequired(),
    }),
  existingImage: Yup.string(),
});

export default addCategorySchema;
