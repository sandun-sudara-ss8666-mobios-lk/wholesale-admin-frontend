import { Box, Typography, Grid, Button, useTheme } from '@mui/material';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import MSearchableDropdown from '../MarketDropDown/MSearchableDropdown';
import { useEffect, useState } from 'react';
import { apiPost, apiGet } from '../../api/apiManager';
import { useVendorId } from '../../hooks/useUserData';

function FilterProducts({ onFilterSubmit }) {
  const { control, handleSubmit, watch, reset } = useForm();
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [subSubCategoryOptions, setSubSubCategoryOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const vendorId = useVendorId();

  const theme = useTheme();

  // Watch for changes in the form fields
  const brand = watch('brand');
  const category = watch('category');
  const subCategory = watch('subCategory');
  const subSubCategory = watch('subSubCategory');

  // Handle form submission
  const onSubmit = () => {
    const filterData = {
      brand: brand?.value || '',
      category: category?.value || '',
      subCategory: subCategory?.value || '',
      subSubCategory: subSubCategory?.value || '',
    };
    onFilterSubmit(filterData);
  };

  // Fetch categories whenever vendorId is ready
  useEffect(() => {
    if (vendorId === null || vendorId === undefined) return;

    const fetchCategories = async () => {
      try {
        const response = await apiPost({
          path: '/categories/list',
          requestBody: vendorId ? { vendor_id: vendorId } : {},
        });
        if (response.status === 200 || response.status === 201) {
          const categories = response.data.data.map(category => ({
            value: category.id,
            label: category.name,
          }));
          setCategoryOptions(categories);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, [vendorId]);

  // Fetch brands whenever vendorId is ready
  useEffect(() => {
    if (vendorId === null || vendorId === undefined) return;

    const fetchBrands = async () => {
      try {
        const path = vendorId ? `/brands/list/?vendor_id=${vendorId}` : '/brands/list';
        const response = await apiGet({ path });
        if (response.status === 200 || response.status === 201) {
          const brands = response.data.data.map(brand => ({
            value: brand.id,
            label: brand.name || `Brand ${brand.id}`,
          }));
          setBrandOptions(brands);
        }
      } catch (error) {
        console.error('Error fetching brands:', error);
      }
    };

    fetchBrands();
  }, [vendorId]);

  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!selectedCategory) return;

      try {
        const response = await apiPost({
          path: '/sub-category/list',
          requestBody: {
            category_id: selectedCategory,
            ...(vendorId ? { vendor_id: vendorId } : {}),
          },
        });
        if (response.status === 200 || response.status === 201) {
          const subCategories = response.data.data.map(subCategory => ({
            value: subCategory.id,
            label: subCategory.name,
          }));
          setSubCategoryOptions(subCategories);
        }
      } catch (error) {
        console.error('Error fetching subcategories:', error);
      }
    };

    fetchSubCategories();
  }, [selectedCategory, vendorId]);

  useEffect(() => {
    const fetchSubSubCategories = async () => {
      if (!selectedSubCategory) return;

      try {
        const response = await apiPost({
          path: '/sub-sub-category/list',
          requestBody: { sub_category_id: selectedSubCategory },
        });
        if (response.status === 200 || response.status === 201) {
          const subSubCategories = response.data.data.map(subSubCategory => ({
            value: subSubCategory.id,
            label: subSubCategory.name,
          }));
          setSubSubCategoryOptions(subSubCategories);
        }
      } catch (error) {
        console.error('Error fetching sub-subcategories:', error);
      }
    };

    fetchSubSubCategories();
  }, [selectedSubCategory]);

  const handleReset = () => {
    reset({
      brand: null,
      category: null,
      subCategory: null,
      subSubCategory: null,
    });
    setSelectedCategory(null);
    setSelectedSubCategory(null);
    setSubCategoryOptions([]);
    setSubSubCategoryOptions([]);
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Filter Products
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          {/* Brand Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MSearchableDropdown
              control={control}
              label="Brand"
              name="brand"
              options={brandOptions}
              placeholder="Select Brand"
              fullWidth
            />
          </Grid>

          {/* Category Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MSearchableDropdown
              control={control}
              label="Category"
              name="category"
              options={categoryOptions}
              placeholder="Select Category"
              fullWidth
              onChange={(value) => setSelectedCategory(value?.value || null)}
            />
          </Grid>

          {/* Sub Category Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MSearchableDropdown
              control={control}
              label="Sub Category"
              name="subCategory"
              options={subCategoryOptions}
              placeholder="Select Sub Category"
              fullWidth
              onChange={(value) => setSelectedSubCategory(value?.value || null)}
            />
          </Grid>

          {/* Sub Sub Category Dropdown */}
          {/*<Grid item xs={12} sm={6} md={3}>*/}
          {/*  <MSearchableDropdown*/}
          {/*    control={control}*/}
          {/*    label="Sub Sub Category"*/}
          {/*    name="subSubCategory"*/}
          {/*    options={subSubCategoryOptions}*/}
          {/*    placeholder="Select Sub Sub Category"*/}
          {/*    fullWidth*/}
          {/*  />*/}
          {/*</Grid>*/}
        </Grid>

        {/* Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            sx={{
              marginRight: 2,
              width: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            color="primary"
            sx={{
              width: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            type="submit"
          >
            Search
          </Button>
        </Box>
      </form>
    </Box>
  );
}

FilterProducts.propTypes = {
  onFilterSubmit: PropTypes.func.isRequired,
};

export default FilterProducts;
