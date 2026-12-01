import { Box, Typography, Grid, Button, useTheme } from '@mui/material';
import { useForm } from 'react-hook-form';
import MDropDown from '../MarketDropDown/MDropDown';
import MDateField from '../MarketDateField/MDateField'; // Importing the date picker component

function CustomerLoyaltyPointFilter() {
  const { control, handleSubmit } = useForm({
    defaultValues: {
      orderType: 'all',
      store: 'inhouse',
      customer: 'all',
      dataType: 'others',
      startDate: null, // Adding start date
      endDate: null, // Adding end date
    },
  });

  const theme = useTheme();

  const onSubmit = (data) => {
    console.log(data);
  };

  const fundTypeOptions = [
    { value: 'all', label: 'All' },
    { value: 'type1', label: 'Type 1' },
    { value: 'type2', label: 'Type 2' },
    { value: 'type3', label: 'Type 3' },
  ];

  const customerTypeOptions = [
    { value: 'inhouse', label: 'All Customers' },
    { value: 'type1', label: 'Type 1' },
    { value: 'type2', label: 'Type 2' },
    { value: 'type3', label: 'Type 3' },
  ];

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Filter options
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          {/* Start Date Picker */}
          <Grid item xs={12} sm={6}>
            <MDateField
              control={control}
              name="startDate"
              fullWidth
            />
          </Grid>

          {/* End Date Picker */}
          <Grid item xs={12} sm={6}>
            <MDateField
              control={control}
              name="endDate"
              fullWidth
            />
          </Grid>

          {/* Order Type Dropdown */}
          <Grid item xs={12} sm={6}>
            <MDropDown
              control={control}
              name="fundType"
              options={fundTypeOptions}
              placeholder="Select Fund Type"
              fullWidth
            />
          </Grid>

          {/* Store Dropdown */}
          <Grid item xs={12} sm={6}>
            <MDropDown
              control={control}
              name="customerType"
              options={customerTypeOptions}
              placeholder="Select Customer Type"
              fullWidth
            />
          </Grid>
        </Grid>

        {/* Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            color="primary"
            sx={{
              width: 'fit-content',
              minWidth: '100px',
              '&:focus': { outline: 'none' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            type="submit"
          >
            Filter
          </Button>
        </Box>
      </form>
    </Box>
  );
}

export default CustomerLoyaltyPointFilter;
