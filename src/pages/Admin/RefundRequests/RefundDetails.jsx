import {useEffect, useState} from 'react';
import {Box, Container, Grid, Typography} from '@mui/material';
import {CurrencyExchangeOutlined} from '@mui/icons-material';
import {useNavigate, useParams} from 'react-router-dom';
import DeliverymanInfo from '../../../components/RefundRequests/Details/DeliverymanInfo';
import ProductDetails from '../../../components/RefundRequests/Details/ProductDetails';
import ReasonByCustomer from '../../../components/RefundRequests/Details/ReasonByCustomer';
import RefundSummary from '../../../components/RefundRequests/Details/RefundSummary';
import StatusChangedLog from '../../../components/RefundRequests/Details/StatusChangedLog';
import VendorInfo from '../../../components/RefundRequests/Details/VendorInfo';
import {apiPost} from '../../../api/apiManager';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";

function RefundDetails() {
  const { refundId } = useParams();
  const [refundData, setRefundData] = useState(null);
  const [proDetails, setProDetails] = useState(null);
  const [reason, setReason] = useState(null);
  const [vendorInfo, setVendorInfo] = useState(null);
  const [deliveryman, setDeliveryman] = useState(null);
  const [statusChanged, setStatusChanged] = useState(null);
  const [error, setError] = useState(null);
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();


  useEffect(() => {
    const fetchRefundDetails = async () => {
      try {
        const response = await apiPost({
          path: '/refund-request/view',
          requestBody: { id: refundId },
        });

        if (response.status === 200 || response.status === 201) {
          const data = response.data.data;
          const mappedRefundData = {
            refundId: data.id,
            requestedDate: new Date(data.created_datetime).toLocaleString(),
            status: data.status,
            paymentMethod: data.order_product.orders.payment_status,
            orderDetailsLink: `/orders/pending/details/${data.order_product.orders.id}`,
          };
          setRefundData(mappedRefundData);

          const mappedProDetails = {
            id: data.order_product.id,
            ProductName: data.order_product.product.name,
            Quantity: data.order_product.qty,
            TotalPrice: data.order_product.orders?.total,
            TotalDiscount: data.order_product.discount_amount,
            CouponDiscount: 0.00,
            TotalTax: data.order_product.tax_amount,
            Subtotal: data.order_product.orders?.total + data.order_product.tax_amount,
            RefundableAmount: data.order_product.orders?.total + data.order_product.tax_amount,
            Variation: 'Bags-L',
            Status: data.order_product.status,
            ImageUrl: `${BASE_URL}/media/${data.order_product.product.thumbnail}?type=brand`,
          };
          setProDetails(mappedProDetails);

          const mappedReason = {
            reasonText: data.comment,
            photos: [],
          };
          setReason(mappedReason);

          const mappedVendorInfo = {
            shopname: data.order_product.product.shop.name,
            email: data.order_product.product.shop.vendor.email,
            phone: data.order_product.product.shop.contact,
          };
          setVendorInfo(mappedVendorInfo);

          const mappedDeliveryman = {
            name: data.order_product.orders.user.name,
            email: data.order_product.orders.user.email,
            phone: data.order_product.orders.user.phone,
          };
          setDeliveryman(mappedDeliveryman);

          const mappedStatusChanged = [
            {
              id: 1,
              changedby: 'Admin',
              date: data.created_datetime,
              status: 'Refund Initiated',
              approved_rejected_note: 'Refund request initiated due to damaged product.',
            },
            // Add more status changes if available in the API response
          ];
          console.log('Mapped Status Changed Log:', mappedStatusChanged);
          setStatusChanged(mappedStatusChanged);
        }
      } catch (error) {
        console.error('Error fetching refund details:', error);
        setError('Failed to fetch refund details. Please try again later.');
      }
    };

    fetchRefundDetails();
  }, [refundId, BASE_URL]);

  const handleStatusChange = async (status) => {
    confirmDialog({
      title: `Are you sure you want to ${status.toLowerCase()} this refund request?`,
      text: `You are about to ${status.toLowerCase()} the refund request.`,
      confirmButtonText: `Yes, ${status.toLowerCase()} it!`,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: '/refund-request/status/update',
            requestBody: {
              order_product_id: proDetails.id,
              status: status,
            },
          });

          if (response.status === 200 || response.status === 201) {
            showAlterToast({
              icon: 'success',
              title: `Refund request ${status.toLowerCase()} successfully!`,
            });
            // Update the status in the state
            setProDetails((prevDetails) => ({
              ...prevDetails,
              Status: status,
            }));
            // Navigate to the appropriate route
            if (status === 'APPROVED') {
              navigate('/refunds/approved');
            } else if (status === 'REJECTED') {
              navigate('/refunds/rejected');
            }
          } else {
            showAlterToast({
              icon: 'error',
              title: 'Failed to update refund request status.',
            });
          }
        } catch (error) {
          console.error('Error updating refund request status:', error);
          showAlterToast({
            icon: 'error',
            title: 'Failed to update refund request status.',
          });
        }
      }
    });
  };

  if (error) {
    return <div>{error}</div>;
  }

  if (!refundData) {
    return <div>Loading...</div>;
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <CurrencyExchangeOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Refund Details - {refundId}
        </Typography>
      </Box>

      {/* Grid Layout */}
      <Grid container spacing={2} style={{ height: '100%' }}>
        {/* First Row */}
        <Grid item xs={12} md={4} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <RefundSummary data={refundData} />
        </Grid>
        <Grid item xs={12} md={8} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <ProductDetails
            data={proDetails}
            onApprove={() => handleStatusChange('APPROVED')}
            onReject={() => handleStatusChange('REJECTED')}
            refundStatus={refundData?.status}
          />
        </Grid>

        {/* Second Row */}
        <Grid item xs={12} md={4} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <ReasonByCustomer data={reason} />
        </Grid>
        <Grid item xs={12} sm={6} md={4} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <VendorInfo data={vendorInfo} />
        </Grid>
        <Grid item xs={12} sm={6} md={4} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <DeliverymanInfo data={deliveryman} />
        </Grid>

        {/* Third Row */}
        <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <StatusChangedLog data={statusChanged} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default RefundDetails;
