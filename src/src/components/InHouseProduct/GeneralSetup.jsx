import { Box, Typography, Grid } from '@mui/material';
import { useForm } from 'react-hook-form';
import MDropDown from '../MarketDropDown/MDropDown';

function GeneralSetup() {
  // React Hook Form control initialization
  const { control, handleSubmit } = useForm();

  // Handle form submission
  const onSubmit = (data) => {
    console.log(data); // Here you can handle the form submission logic
  };

  // Options for the dropdowns
  const brandTypeOptions = [
    { value: 'all', label: 'All' },
    { value: 'type1', label: 'Type 1' },
    { value: 'type2', label: 'Type 2' },
    { value: 'type3', label: 'Type 3' }
  ];

  const categoryOptions = [
    { value: 'inhouse', label: 'Inhouse' },
    { value: 'store1', label: 'Store 1' },
    { value: 'store2', label: 'Store 2' }
  ];

  const subCategoryOptions = [
    { value: 'all', label: 'All Customers' },
    { value: 'customer1', label: 'Customer 1' },
    { value: 'customer2', label: 'Customer 2' }
  ];

  const subSubCategoryOptions = [
    { value: 'others', label: 'Others' },
    { value: 'data1', label: 'Data Type 1' },
    { value: 'data2', label: 'Data Type 2' }
  ];

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
      General Setup
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          {/* Brand Dropdown */}
          <Grid item xs={12} sm={6} md={3}>
            <MDropDown
              control={control}
              label="Brand"
              name="brand"
              options={brandTypeOptions}
              placeholder="All Brands"
              fullWidth
            />
          </Grid>

          {/* Category Dropdown */}
          <Grid item xs={12} sm={6} md={3}>
            <MDropDown
              control={control}
              label="Category"
              name="category"
              options={categoryOptions}
              placeholder="Select Category"
              fullWidth
            />
          </Grid>

          {/* Sub Category Dropdown */}
          <Grid item xs={12} sm={6} md={3}>
            <MDropDown
              control={control}
              label="Sub Category"
              name="subCategory"
              options={subCategoryOptions}
              placeholder="Select Sub Category"
              fullWidth
            />
          </Grid>

          {/* Sub Sub Category Dropdown */}
          <Grid item xs={12} sm={6} md={3}>
            <MDropDown
              control={control}
              label="Sub Sub Category"
              name="subSubCategory"
              options={subSubCategoryOptions}
              placeholder="Select Sub Sub Category"
              fullWidth
            />
          </Grid>
        </Grid>
      </form>
    </Box>
  );
}

export default GeneralSetup;
