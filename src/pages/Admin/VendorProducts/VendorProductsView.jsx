import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Box, Button, CircularProgress, Container, Grid, Typography} from '@mui/material';
import {CurrencyExchangeOutlined} from '@mui/icons-material';
import {apiPost} from '../../../api/apiManager';
import ProductDetails from '../../../components/VendorProduct/Details/ProductDetails';
import GeneralInformation from '../../../components/VendorProduct/Details/GeneralInformation';
import VariationTable from '../../../components/VendorProduct/Details/VariationTable';
import PriceInformation from '../../../components/VendorProduct/Details/PriceInformation';
import ProductSpecification from '../../../components/Subscriptions/Details/ProductSpecification';
import {useUserRole} from '../../../hooks/useUserData';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";

function VendorProductsView() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [productDetail, setProductDetail] = useState(null);
  const [generalInfo, setGeneralInfo] = useState(null);
  const [priceInfo, setPriceInfo] = useState(null);
  const [combinationDetail, setCombinationDetail] = useState([]);
  const [specificationDetail, setSpecificationDetail] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isApproved, setIsApproved] = useState(null);
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const userRole = useUserRole();

  const getShippingMethod = (data) => {
    let shippingMethod = [];

    if (data.is_shipping_available) {
      shippingMethod.push('Shipping Available');
    }
    if (data.is_pickup_available) {
      shippingMethod.push('Pickup Available');
    }
    if (data.free_shipping) {
      shippingMethod.push('Free Shipping');
    }

    return shippingMethod.join(', ');
  };

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await apiPost({
          path: '/products/view',
          requestBody: { product_id: productId },
        });

        if (response.status === 200 || response.status === 201) {
          const data = response.data.data;

          const mappedProductData = {
            name: data.name ?? 'N/A',
            description: data.description ?? 'N/A',
            shortDescription: data.short_description ?? 'N/A',
            mainImage: `${BASE_URL}/media/${data.thumbnail}?type=brand`,
            additionalImages: data.image.map((img) => `${BASE_URL}/media/${img.name}?type=brand`),
          };

          setProductDetail(mappedProductData);

          const mappedGeneralInfo = {
            productType: data.product_type?.name ?? 'N/A',
            brand: data.brand?.name ?? 'N/A',
            category: data.category?.name ?? 'N/A',
            subCategory: data.sub_category?.name ?? 'N/A',
            subSubCategory: data.sub_sub_category?.name ?? 'N/A',
            subSubSubCategory: data.sub_sub_sub_category?.name ?? 'N/A',
            sku: data.sku,
            unit: data.unit,
          };
          setGeneralInfo(mappedGeneralInfo);

          const mappedPriceInfo = {
            unitPrice: data.unit_price,
            minimumOrderQty: data.minimum_order_qty,
            currentStockQty: data.current_stock,
            discountType: data.discount_type,
            discount: data.discount,
            tax: data.tax,
            taxCalculation: data.tax_model,
            shippingMethod: getShippingMethod(data),
            shippingCost: data.shipping_cost,
            shippingDays: data.shipping_days,
            shippingCostMultiplied: data.is_multiply_qty ? 'Yes' : 'No',
            processingFeeEnabled: data.is_processing_fee,
            processingFeeName: data.processing_fee_name,
            processingFee: data.processing_fee,
          };
          setPriceInfo(mappedPriceInfo);

          if (Array.isArray(data.combination)) {
            const mapedCombinationData = data.combination.map((combination) => ({
              id: combination.id,
              image: combination.image,
              variation: combination.variation,
              price: combination.price,
              stock: combination.stock,
            }));
            setCombinationDetail(mapedCombinationData);
          }

          const specificationsData = data.specifications && Array.isArray(data.specifications)
            ? data.specifications.map((spec) => ({
                id: spec.id,
                name: spec.name,
                value: spec.value,
              }))
            : [];

          setSpecificationDetail(specificationsData);

          setIsApproved(data.is_approved);

          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching product details:', err);
        setError(err);
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [productId, BASE_URL]);

  const handleApprove = async () => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'You are about to approve this product.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, approve it!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: '/products/approval',
            requestBody: { product_id: productId, is_approved: 'APPROVED' },
          });

          if (response.status === 200 || response.status === 201) {
            showAlterToast({
              icon: 'success',
              title: 'Product approved successfully!',
            }).then(() => {
              navigate('/vendor-products/approved-products');
            });
          } else {
            throw new Error('Failed to approve product');
          }
        } catch (err) {
          console.error('Error approving product:', err);
          showAlterToast({
            icon: 'error',
            title: 'Error approving product',
          });
        }
      }
    });
  };

  const handleReject = async () => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'You are about to reject this product.',
      confirmButtonText: 'Yes, reject it!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: '/products/approval',
            requestBody: { product_id: productId, is_approved: 'REJECTED' },
          });

          if (response.status === 200 || response.status === 201) {
            showAlterToast({
              icon: 'success',
              title: 'Product rejected successfully!',
            }).then(() => {
              navigate('/vendor-products/denied-products');
            });
          } else {
            throw new Error('Failed to reject product');
          }
        } catch (err) {
          console.error('Error rejecting product:', err);
          showAlterToast({
            icon: 'error',
            title: 'Error rejecting product',
          });
        }
      }
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <CurrencyExchangeOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Vendor Products Details
        </Typography>
      </Box>

      <Grid container spacing={2} style={{ height: '100%' }}>
        <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column' }}>
          <ProductDetails product={productDetail} />
        </Grid>
        <Grid item xs={6} style={{ display: 'flex', flexDirection: 'column' }}>
          <GeneralInformation product={generalInfo} />
        </Grid>
        <Grid item xs={6} style={{ display: 'flex', flexDirection: 'column' }}>
          <PriceInformation product={priceInfo} />
        </Grid>
        <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column' }}>
          <VariationTable product={combinationDetail} />
        </Grid>
        <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column' }}>
          <ProductSpecification product={specificationDetail} />
        </Grid>
        {userRole === 'Admin' && (
          <Grid item xs={12} style={{ display: 'flex', justifyContent: 'flex-end', gap: 2, marginTop: 2 }}>
            {isApproved === 'PENDING' && (
              <>
                <Button variant="contained" color="success" onClick={handleApprove}>
                  Approve
                </Button>
                <Button variant="contained" color="error" onClick={handleReject}>
                  Reject
                </Button>
              </>
            )}
            {isApproved === 'APPROVED' && (
              <Button variant="contained" color="error" onClick={handleReject}>
                Reject
              </Button>
            )}
            {isApproved === 'REJECTED' && (
              <Button variant="contained" color="success" onClick={handleApprove}>
                Approve
              </Button>
            )}
          </Grid>
        )}
      </Grid>
    </Container>
  );
}

export default VendorProductsView;
