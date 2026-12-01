import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, CircularProgress, Chip } from '@mui/material';
import { ArticleOutlined, StorefrontOutlined } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import OrderOverview from '../../../components/Orders/Details/OrderOverview';
import OrderShipping from '../../../components/Orders/Details/OrderShipping';
import OrderPaymentSlip from '../../../components/Orders/Details/OrderPaymentSlip';
import CustomerInfo from '../../../components/Orders/Details/CustomerInfo';
import OrderInvoice from '../../../components/Orders/Details/OrderInvoice';
import ShippingAddress from '../../../components/Orders/Details/ShippingAddress';
import BillingAddress from '../../../components/Orders/Details/BillingAddress';
import ShopInfo from '../../../components/Orders/Details/ShopInfo';
import { useOrderUserId } from '../../../hooks/useSpecialData';
import { apiPost } from '../../../api/apiManager';

// Import the environment variable
const BASE_URL = import.meta.env.VITE_BASE_URL;

function OrderDetails() {
  const { orderId } = useParams();
  const userId = useOrderUserId();
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoadinguserId, setIsLoadinguserId] = useState(true);

  useEffect(() => {
    if (userId !== null) {
      setIsLoadinguserId(false);
    }
  }, [userId]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: '/order/view',
        requestBody: {
          order_id: orderId,
          vendor_id: userId,
        },
      });

      if (response.status === 201) {
        const data = response.data.data;

        // Transforming API data to match component requirements
        const overviewData = {
          currency: data.orderProducts?.[0]?.product?.shop?.display_currency || 'LKR',
          id: data.order_id,
          date: new Date(data.created_datetime).toLocaleDateString(),
          time: new Date(data.created_datetime).toLocaleTimeString(),
          status: data.status,
          paymentMethod: data.payment_method || 'Standard',
          paymentStatus: data.payment_status,
          shippingMethod: data.shipping_method,
          trackingId: data.tracking_id,
          deliveryProvider: data.delivery_provider,
          waybill: data.koombiyo_waybill,
          items: data.orderProducts.map((product) => {
            return {
              name: product.product.name,
              quantity: product.qty,
              variation: product.productAttributeCombination?.variation || 'N/A',
              price: product.purchase_price,
              tax: Number(product.tax_amount || 0),
              discount: Number(product.discount_amount || 0),
              image: `${BASE_URL}/media/${product.productAttributeCombination?.image || product.product.thumbnail}?type=brand`,
            };
          }),
        };

        const customerFullName =
          data.user?.name ||
          [data.user?.f_name, data.user?.l_name].filter(Boolean).join(' ') ||
          (data.user?.is_guest ? 'Guest Customer' : 'Customer');

        const customerData = {
          name: customerFullName,
          phone: data.user?.phone || 'N/A',
          email: data.user?.email || 'N/A',
          ordersCount: data.user_orders_count ?? 1,
          image: data.user?.image ? `${BASE_URL}/media/${data.user.image}?type=profile` : null,
          userType: data.user?.user_type || (data.user?.is_guest ? 'GUEST' : 'CUSTOMER'),
          isGuest: Boolean(data.user?.is_guest || data.checkout_type === 'GUEST'),
          checkoutType: data.checkout_type,
          userId: data.user?.id,
        };

        const slipFileName = data.payment_slip || data.payment_image || null;
        const slipUrl = slipFileName
          ? `${BASE_URL}/media/${encodeURIComponent(slipFileName)}?type=payment`
          : null;

        const paymentSlipData = {
          slipFileName,
          slipUrl,
          paymentMethod: data.payment_method,
          paymentStatus: data.payment_status,
          transactionReference: data.transaction_reference,
          paymentNotes: data.payment_notes,
        };

        // Calculate invoice data
        let itemPriceTotal = 0;
        let itemDiscountTotal = 0;
        let taxTotal = 0;
        let shippingFeeTot = 0;
        let shipping_method = data.shipping_method;

        data.orderProducts.forEach((product) => {
          const itemPrice = product.purchase_price * product.qty;
          const itemDiscount = Number(product.discount_amount || 0) * product.qty;
          const itemTax = Number(product.tax_amount || 0) * product.qty;
          const shippingFee = shipping_method === 'PICK_UP' ? 0 : (product.is_shipping_multiply_qty ? Number(product.shipping_cost || 0) * product.qty : Number(product.shipping_cost || 0));

          itemPriceTotal += itemPrice;
          itemDiscountTotal += itemDiscount;
          taxTotal += itemTax;
          shippingFeeTot += shippingFee;
        });

        const subTotal = itemPriceTotal - itemDiscountTotal;
        const couponDiscount = Number(data.offer_discount_amount || 0);
        const deliveryFee = shippingFeeTot;
        console.log(subTotal, taxTotal, deliveryFee, couponDiscount);
        const total = Number(data.total);

        const invoiceData = {
          currency: overviewData.currency,
          items: [
            { label: 'Total item price', value: itemPriceTotal },
            { label: 'Total discount', value: itemDiscountTotal },
            { label: 'Sub total', value: subTotal },
            { label: 'Coupon discount', value: couponDiscount },
            { label: 'Vat/Tax', value: taxTotal },
            { label: 'Delivery fee', value: deliveryFee },
            { label: 'Processing fees', value: data.orderProducts.reduce((sum, item) => sum + Number(item.processing_fee || 0), 0) },
          ],
          total: total,
        };

        const addressDataShipping = data.shippingAddress
          ? {
            name: data.shippingAddress.contact_name,
            contact: data.shippingAddress.contact_phone,
            country: data.shippingAddress.country,
            city: data.shippingAddress.city,
            zipCode: data.shippingAddress.zip_code,
            fullAddress: data.shippingAddress.address,
          }
          : null;

        const addressDataBilling = data.billingAddress
          ? {
            name: data.billingAddress.contact_name,
            contact: data.billingAddress.contact_phone,
            country: data.billingAddress.country,
            city: data.billingAddress.city,
            zipCode: data.billingAddress.zip_code,
            fullAddress: data.billingAddress.address,
          }
          : null;

        const firstShop = data.orderProducts?.[0]?.product?.shop;
        const shopData = firstShop
          ? {
              name: firstShop.name,
              ordersServed: firstShop.vendor?.order_count || 0,
              logo: `${BASE_URL}/media/${firstShop.image}?type=profile`,
            }
          : null;

        const pickupAddress = (data.shipping_method === 'PICK_UP' && firstShop)
          ? {
              shopName: firstShop.name,
              contact: firstShop.contact,
              city: firstShop.city,
              district: firstShop.district,
              fullAddress: [
                firstShop.address_line1,
                firstShop.address_line2,
                firstShop.city,
                firstShop.district,
                firstShop.zip_code,
              ]
                .filter(Boolean)
                .join(', '),
            }
          : null;

        setOrderData({
          overviewData,
          customerData,
          paymentSlipData,
          invoiceData,
          addressDataShipping,
          addressDataBilling,
          shopData,
          pickupAddress,
          shippingMethod: data.shipping_method,
        });
      } else {
        setError(response.message || 'Failed to fetch order details.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoadinguserId && userId !== null) {
      fetchOrderDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, isLoadinguserId, userId]);

  if (isLoadinguserId || loading) {
    return (
      <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
        <Typography color="error" textAlign="center">
          {error}
        </Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <ArticleOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Order Details
        </Typography>
      </Box>

      <Grid container spacing={2} style={{ height: '100%' }}>
        {/* Left Column (OrderOverview and OrderInvoice) */}
        <Grid item xs={8} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box sx={{ flex: 1, height: '100%', marginBottom: 2 }}>
            <OrderOverview orderData={orderData.overviewData} invoice_data={orderData.invoiceData} />
          </Box>
          <Box sx={{ flex: 1, height: '100%' }}>
            <OrderInvoice invoiceData={orderData.invoiceData} />
          </Box>
        </Grid>

        {/* Right Column (OrderShipping, OrderPaymentSlip, CustomerInfo, ShippingAddress, BillingAddress, ShopInfo) */}
        <Grid item xs={4} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box sx={{ flex: 1, marginBottom: 2 }}>
            <OrderShipping
              initialValues={{
                orderStatus: orderData.overviewData.status,
                paymentStatus: orderData.overviewData.paymentStatus,
              }}
            />
          </Box>

          {/* Payment & Bank Slip Section */}
          {(orderData.overviewData.paymentMethod === 'BANK_TRANSFER' ||
            Boolean(orderData.paymentSlipData?.slipFileName)) && (
            <Box sx={{ flex: 1, marginBottom: 2 }}>
              <OrderPaymentSlip {...orderData.paymentSlipData} />
            </Box>
          )}

          <Box sx={{ flex: 1, marginBottom: 2 }}>
            <CustomerInfo customerData={orderData.customerData} />
          </Box>

          {/* Shipping Address or Store Pick Up Location */}
          {orderData.shippingMethod === 'PICK_UP' && orderData.pickupAddress ? (
            <Box sx={{ flex: 1, marginBottom: 2 }}>
              <Box
                sx={{
                  backgroundColor: 'background.paper',
                  boxShadow: 1,
                  borderRadius: 2,
                  padding: 2,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant="h6" color="text.primary">
                    Pickup Location
                  </Typography>
                  <Chip
                    size="small"
                    icon={<StorefrontOutlined fontSize="small" />}
                    label="Store Pick Up"
                    color="info"
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  <strong>Store:</strong> {orderData.pickupAddress.shopName}
                </Typography>
                {orderData.pickupAddress.contact && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    <strong>Contact:</strong> {orderData.pickupAddress.contact}
                  </Typography>
                )}
                {orderData.pickupAddress.city && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    <strong>City:</strong> {orderData.pickupAddress.city}
                  </Typography>
                )}
                <Typography variant="body2" color="text.primary" sx={{ mt: 1, fontWeight: 'bold' }}>
                  Address:
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {orderData.pickupAddress.fullAddress || 'Pickup in store'}
                </Typography>
              </Box>
            </Box>
          ) : (
            orderData.addressDataShipping && (
              <Box sx={{ flex: 1, marginBottom: 2 }}>
                <ShippingAddress addressData={orderData.addressDataShipping} />
              </Box>
            )
          )}

          {orderData.addressDataBilling && (
            <Box sx={{ flex: 1, marginBottom: 2 }}>
              <BillingAddress addressData={orderData.addressDataBilling} />
            </Box>
          )}

          {userId !== '' && orderData.shopData && (
            <Box sx={{ flex: 1 }}>
              <ShopInfo shopData={orderData.shopData} />
            </Box>
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default OrderDetails;
