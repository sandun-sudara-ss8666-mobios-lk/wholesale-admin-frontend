import React from 'react';
import PropTypes from 'prop-types';
import { Box, Grid } from '@mui/material';
import MSearchField from '../MarketSearchField/MSearchField';
import MDropDown from '../MarketDropDown/MDropDown';
import ProductGalleryCard from '../ProductGallery/ProductGalleryCard'; 

function ProductGalleryTable({ control }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedStore, setSelectedStore] = React.useState('');
  const [selectedBrand, setSelectedBrand] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('');

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  // Handle dropdown value changes
  const handleStoreChange = (event) => {
    setSelectedStore(event.target.value);
  };

  const handleBrandChange = (event) => {
    setSelectedBrand(event.target.value);
  };

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
  };

  const SampleOptions = [
    { value: 'all', label: 'All' },
    { value: 'store1', label: 'Store 1' },
    { value: 'store2', label: 'Store 2' },
    { value: 'store3', label: 'Store 3' }
  ];

  // Sample products data
  const products = [
    {
      title: 'Product ABC',
      brand: 'Brand X',
      category: 'Electronics',
      productType: 'Gadget',
      productUnit: 'pcs',
      currentStock: 20,
      sku: '123ABC',
      description: 'This is a great product for tech enthusiasts.',
      imageUrl: 'https://newlankatools.lk/public/uploads/products/photos/XJf4UO3ByNPWBQwTtdGBoioGzmoPAmpnSdydLRUe.jpeg',
    },
    {
      title: 'Product XYZ',
      brand: 'Brand Y',
      category: 'Home Appliances',
      productType: 'Appliance',
      productUnit: 'kg',
      currentStock: 50,
      sku: '456XYZ',
      description: 'This is a useful home appliance.',
      imageUrl: 'data:image/jpeg;base64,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',
    },
  ];

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Filters Section */}
      <Grid container alignItems="center" justifyContent="space-between" spacing={2} sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MDropDown
            control={control}
            label="Store"
            name="store"
            options={SampleOptions}
            placeholder="Select Store"
            value={selectedStore}
            onChange={handleStoreChange}
            fullWidth
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MDropDown
            control={control}
            label="Brand"
            name="brand"
            options={SampleOptions}
            placeholder="Select Brand"
            value={selectedBrand}
            onChange={handleBrandChange}
            fullWidth
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MDropDown
            control={control}
            label="Category"
            name="category"
            options={SampleOptions}
            placeholder="Select Category"
            value={selectedCategory}
            onChange={handleCategoryChange}
            fullWidth
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3} mt={3.5}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
      </Grid>

      {/* Product Cards Section */}
      <Grid container spacing={2}>
      {products.map((product, index) => (
        <Grid item xs={12} key={index}>
          <ProductGalleryCard product={product} />
        </Grid>
      ))}
    </Grid>
    </Box>
  );
}

ProductGalleryTable.propTypes = {
  control: PropTypes.object.isRequired,
};

export default ProductGalleryTable;
