import {Box, Container, Grid, Typography} from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import CustomerWalletBonusDetails from '../../../components/Customers/CustomerWalletBonusDetails';
import {FormProvider, useForm} from 'react-hook-form';
import {useShopId} from '../../../hooks/useUserData';
import {useNavigate} from 'react-router-dom';
import CustomerWalletBonusTable from "../../../components/Customers/CustomerWalletBonusTable"

// Importing mock data from JSON file
import customerBonusWallet from '../../../../mock-data/Customers/customerBonusWallet.json';

function CustomerWalletBonusSetup() {
  const methods = useForm({
    defaultValues: {
      Bonus_Title: '',
      description: '',
      bonus_amount:'',
      minimum_add_amount:'',
      bonus_type:'one',
    }
  });

  const { control, handleSubmit, setValue, formState: { isSubmitting } } = methods;
  const shopId = useShopId();
  const navigate = useNavigate(); // Initialize useNavigate

  // const handleSubmitData = async (data) => {
  //   console.log('Form data received:', data);

  //   // Prepare `attributeValues` safely
  //   const preparedAttributeValues = (data.attributeValues || []).map(attr => ({
  //     attributeId: attr.attributeId,
  //     values: attr.values,
  //   }));

  //   // Prepare `combinations` safely
  //   const preparedCombinations = (data.combinations || []).map(comb => ({
  //     variation: comb.attributeVariation,
  //     image: comb.image,
  //     price: parseFloat(comb.price),
  //     sku: comb.sku,
  //     stock: parseInt(comb.stock),
  //   }));

  //   const payload = {
  //     shop_id: shopId,
  //     name: data.productName,
  //     description: data.description,
  //     short_description: data.shortDescription,
  //     // product_type_id: data.productType,
  //     product_type_id: "1",
  //     category_id: data.category.value,
  //     sub_category_id: data.subCategory.value,
  //     sub_sub_category_id: data.subSubCategory.value,
  //     sub_sub_sub_category_id: data.subSubSubCategory.value,
  //     brand_id: data.brand.value,
  //     sku: data.productSKU,
  //     unit: data.unit,
  //     search_tag: data.searchtags,
  //     unit_price: parseFloat(data.unitPrice),
  //     minimum_order_qty: parseInt(data.MinimumOrderQty, 10),
  //     qty: parseInt(data.CurrentStockQty, 10),
  //     discount: data.DiscountAmount,
  //     discount_type: data.DiscountType || "NONE",
  //     tax: data.TaxAmount,
  //     tax_type: "PERCENT",
  //     tax_model: data.TaxCalculation,
  //     shipping_cost: parseFloat(data.ShippingCost),
  //     // shipping_days: parseInt(data.ShippingDays, 10),
  //     shipping_days: 10,
  //     multiply_qty: data.shippingCostMultiply,
  //     thumbnail: data.thumbnail,
  //     product_images: data.productImages,
  //     video_provider: 'YOUTUBE',
  //     video_url: data.link,
  //     refundable: false,
  //     free_shipping: false,
  //     meta_title: "null",
  //     meta_description: "null",
  //     meta_image: "null",
  //     attributeValues: preparedAttributeValues,
  //     combinations: preparedCombinations,
  //   };
  //   console.log('Payload being sent to API:', payload);

  //   try {
  //     const response = await apiPost({
  //       path: '/products/create',
  //       requestBody: payload,
  //     });
  //     console.log('API Response:', response);
  //     showAlterToast({
  //       icon: 'success',
  //       title: 'Product added successfully!',
  //     });
  //     setTimeout(() => {
  //       navigate('/in-house-products/products-list');
  //     }, 1000);
  //   } catch (error) {
  //     if (error.response) {
  //       console.error('Error response from API:', error.response.data);
  //     } else {
  //       console.error('Error submitting product:', error);
  //     }
  //     showAlterToast({
  //       icon: 'error',
  //       title: 'Error adding product!',
  //     });
  //   }
  // };

  return (
    <FormProvider {...methods}>
      <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
          <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 30 }} />
          <Typography variant="h5" color="textPrimary">
            Wallet Bonus Setup
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <CustomerWalletBonusDetails control={control} handleSubmit={handleSubmit} formData={methods}/>
          </Grid>
          <Grid item xs={12}>
          <CustomerWalletBonusTable customerBonusWallet={customerBonusWallet} />
          </Grid>
        </Grid>
      </Container>
    </FormProvider>
  );
}

export default CustomerWalletBonusSetup;
