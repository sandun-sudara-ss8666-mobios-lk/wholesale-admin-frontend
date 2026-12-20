import React from 'react';
import { Box, Grid, Button, Typography, useTheme } from '@mui/material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import subSubCategorySchema from '../../schema/CategorySetup/subSubCategorySchema';
import MDropDown from '../MarketDropDown/MDropDown';
import MSearchField from '../MarketSearchField/MSearchField';
import MDateField from '../MarketDateField/MDateField';
import { Download as DownloadIcon } from '@mui/icons-material';

function CustomerReviewFilter() {
  // React Hook Form control initialization with validation schema
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(subSubCategorySchema),
    defaultValues: {
      subSubCategoryName: '',
      mainCategory: '',
      subCategory: '',
      priority: '',
      reviewDate: '' // Added for date field
    },
  });

  const theme = useTheme();
  const [searchTerm, setSearchTerm] = React.useState('');

  // Handle form submission
  const onSubmit = (data) => {
    console.log('Form Data:', data); // Log selected values on form submission
  };

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  // Export function (You can replace this with actual export logic)
  const handleExport = () => {
    // Logic for exporting data (e.g., CSV, PDF, etc.)
    console.log('Exporting Filter Data...');
  };

  // Options for the dropdowns
  const selectProductOptions = [
    { value: 'subcategory1', label: 'Products 1' },
    { value: 'subcategory2', label: 'Products 2' },
    { value: 'subcategory3', label: 'Products 3' },
  ];

  const selectCustomerOptions = [
    { value: 'allCustomers', label: 'All Customers' },
    { value: 'selectCustomer2', label: 'select Customer 2' },
    { value: 'selectCustomer3', label: 'select Customer 3' },
  ];

  const statusOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  // Handle reset functionality
  const handleReset = () => {
    reset({
      subSubCategoryName: '',
      mainCategory: '',
      subCategory: '',
      priority: '',
      reviewDate: '',
    });
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 1.5 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Review Table (0) {/* You can dynamically update this number */}
          </Typography>
        </Grid>

        {/* Search Field */}
        <Grid item xs={12} sm="auto" sx={{ display: 'flex', alignItems: 'center' }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
      </Grid>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          {/* Main Category Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MDropDown
              control={control}
              label="Products"
              name="selectProduct"
              options={selectProductOptions}
              placeholder="Select Products"
              fullWidth
            />
          </Grid>

          {/* Products Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MDropDown
              control={control}
              label="Customer"
              name="selectCustomer"
              options={selectCustomerOptions}
              placeholder="Select Customers"
              fullWidth
            />
          </Grid>

          {/* Priority Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MDropDown
              control={control}
              label="Choose Status"
              name="status"
              options={statusOptions}
              placeholder="Select"
              fullWidth
            />
          </Grid>

          {/* Date Selector */}
          <Grid item xs={12} sm={6} md={4}>
            <MDateField
                control={control}
                label="Review Date"
                name="reviewDate"
                fullWidth
                error={!!errors.reviewDate}
                helperText={errors.reviewDate ? errors.reviewDate.message : ''}
            />
          </Grid>
        </Grid>

        {/* Buttons at the bottom-right corner */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 2, mt: 2 }}>
          {/* Filter Button */}
          <Button
            variant="contained"
            color="primary"
            sx={{
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleReset}
          >
            Filter
          </Button>

          {/* Export Button */}
          <Button
            variant="outlined"
            sx={{
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleExport}
          >
            <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />
            Export
          </Button>
        </Box>
      </form>
    </Box>
  );
}

export default CustomerReviewFilter;
