import * as React from 'react';
import { Box, Typography, Button, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Divider, useTheme, } from '@mui/material';
import { useForm } from 'react-hook-form';
import MDropDown from '../../components/MarketDropDown/MDropDown';
import AddNewCustomerModal from '../../components/PosComponents/AddNewCustomerModal';

function BillingSection() {
  // Initialize react-hook-form
  const theme = useTheme();

    const { control, formState: { errors } } = useForm();
      const [openModal, setOpenModal] = React.useState(false); 
  
      const [formData, setFormData] = React.useState({
        ContactName: '',
        Phone: '',
      });
  
      // Close modal
      const handleCloseModal = () => {
        setOpenModal(false);
      };


      const handleAddNewCustomer = () => {

        setOpenModal(true); // Open the modal
        console.log('Selected EmergencyDetailskkkkkkkkkkk:');
      };
  

  // Options for the Customer Actions Dropdown
  const customerActionOptions = [
    { value: 'walkingCustomer', label: 'Walking Customer' },
    { value: 'walkingCustomer2', label: 'Walking Customer2' },
    { value: 'walkingCustomer3', label: 'Walking Customer3' },
    { value: 'walkingCustomer4', label: 'Walking Customer4' }
  ];

  // Options for the Some Dropdown
  const someDropdownOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
    { value: 'option4', label: 'Option 4' }
  ];

  // Sample values for calculations (can be dynamic)
  const subTotal = 35.00;
  const productDiscount = 5.00;
  const extraDiscount = 2.00;
  const couponDiscount = 3.00;
  const tax = 2.50;
  const total = subTotal - productDiscount - extraDiscount - couponDiscount + tax;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Billing Section Label */}
      <Typography variant="h5" sx={{ fontWeight: 'bold', marginBottom: 1 }}>
        Billing Section
      </Typography>

      {/* View All Hold Orders Button */}
      <Button
        variant="contained"
        color="primary"
        fullWidth
        sx={{
          fontWeight: theme.typography.button.fontWeight,
          fontSize: theme.typography.button.fontSize,
          '&:focus': { outline: 'none'},
        }}
      >
        View All Hold Orders
      </Button>

      {/* Customer Action Dropdown and Add New Customer Button */}
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={6}>
          {/* Replaced Select with MDropDown for Customer Actions */}
          <MDropDown
            name="customerActions"
            control={control}
            options={customerActionOptions}
            placeholder="Select an Action"
            fullWidth
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Button
            variant="contained"
            color="primary"
            fullWidth
            sx={{
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
              '&:focus': { outline: 'none'},
            }}
            onClick={() => handleAddNewCustomer()}
          >
            Add New Customer
          </Button>
        </Grid>
      </Grid>

      {/* Full Width Dropdown in the Next Row */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          {/* Replaced Select with MDropDown for Some Dropdown */}
          <MDropDown
            name="someDropdown"
            control={control}
            options={someDropdownOptions}
            placeholder="Select an Option"
            fullWidth
          />
        </Grid>
      </Grid>

      {/* Table Section */}
      <TableContainer component={Paper} sx={{ marginTop: 0 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f0f0f0' }}>
              <TableCell>Item</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Example Rows - Replace with actual data */}
            <TableRow>
              <TableCell>Item 1</TableCell>
              <TableCell>2</TableCell>
              <TableCell>Rs. 10.00</TableCell>
              <TableCell>Rs. 20.00</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Item 2</TableCell>
              <TableCell>1</TableCell>
              <TableCell>Rs. 15.00</TableCell>
              <TableCell>Rs. 15.00</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {/* Total Calculation Section */}
      <Box sx={{ marginTop: 0, padding: 2, backgroundColor: '#f9f9f9', borderRadius: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ color: 'gray' }}>Sub Total:</Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2">Rs. {subTotal.toFixed(2)}</Typography>
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ color: 'gray' }}>Product Discount:</Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2">Rs. {productDiscount.toFixed(2)}</Typography>
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ color: 'gray' }}>Extra Discount:</Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2">Rs. {extraDiscount.toFixed(2)}</Typography>
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ color: 'gray' }}>Coupon Discount:</Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2">Rs. {couponDiscount.toFixed(2)}</Typography>
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ color: 'gray' }}>Tax:</Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2">Rs. {tax.toFixed(2)}</Typography>
          </Grid>
        </Grid>
        {/* Divider before Total */}
        <Divider sx={{ marginY: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>TOTAL:</Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Rs. {total.toFixed(2)}</Typography>
          </Grid>
        </Grid>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', marginTop: 0 }}>
        <Button
          variant="outlined"
          color="primary"
          sx={{
            width: { xs: 'auto', sm: '150px' },
            flex: { xs: '1 1 120px', sm: '0 0 auto' },
            '&:focus': { outline: 'none'},
            fontWeight: theme.typography.button.fontWeight,
            fontSize: theme.typography.button.fontSize,
          }}
        >
          Cancel Order
        </Button>
        <Button
          variant="contained"
          color="primary"
          sx={{
            width: { xs: 'auto', sm: '150px' },
            flex: { xs: '1 1 120px', sm: '0 0 auto' },
            '&:focus': { outline: 'none'},
            fontWeight: theme.typography.button.fontWeight,
            fontSize: theme.typography.button.fontSize,
          }}
        >
          Place Order
        </Button>
      </Box>
            {/* AddNewCustomerModal Component */}
            <AddNewCustomerModal
        openModal={openModal}
        handleCloseModal={handleCloseModal}
        control={control}
        formData={formData}
        setFormData={setFormData}
        errors={errors}
        //handleSave={handleSave}
     //   deliveryEmergencyCon={selectedEmergencyDetails} // Pass the selected brand to the modal
      />
    </Box>
  );
}

export default BillingSection;
