import {useEffect, useState} from 'react';
import {Box, CircularProgress, Container, Grid, Typography} from '@mui/material';
import {Payments} from '@mui/icons-material';
import PaymentForm from '../../components/Payments/PaymentForm';
import PlanSummary from '../../components/Payments/PlanSummary';
import {useLocation, useNavigate} from 'react-router-dom';
import {apiPost} from '../../api/apiManager';
import {useUserId} from '../../hooks/useUserData';
import {useMediaUserId} from "../../hooks/useSpecialData";
import {showAlterToast} from "../../utils/swalHelper.js";


function PaymentPage() {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const subscription = location.state?.subscription;
  const vendorId = useUserId();
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false);
    }
  }, [userId]);

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "payment");

    try {
      const response = await apiPost({
        path: `/media/upload?vendor_id=${userId}`,
        requestBody: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 201) {
        return response.data.data;
      } else {
        throw new Error("Image upload failed");
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error uploading image");
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    let refImage = '';
    if (paymentMethod !== 'card' && file) {
      try {
        refImage = await uploadFile(file);
      } catch (error) {
          showAlterToast({
          icon: 'error',
          title: 'Failed to upload file',
          text: error.message,
        });
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const requestBody = {
        payment_method: paymentMethod.toUpperCase(),
        // data_type: 'SUBSCRIPTION_PAYMENT',
        data_type: 'SUBSCRIPTION_UPGRADE',
        data_id: subscription?.id,
        vendor_id: vendorId,
        remark: remarks,
        ref_image: refImage,
        return_url_base: `${window.location.origin}/settings/my-subscription`,
      };

      const response = await apiPost({
        path: '/payments/create',
        requestBody,
      });

      if (response.status === 200 || response.status === 201) {
        if (paymentMethod === 'card') {
          console.log("Gateway URL:", response.data.data.gatewayUrl);
          localStorage.setItem('gatewayUrl', response.data.data.gatewayUrl);
          localStorage.setItem('paymentMethod', paymentMethod);
          localStorage.setItem('response', response.status);
          
          window.location.href = response.data.data.gatewayUrl;
        } else {
            showAlterToast({
            icon: 'success',
            title: 'Payment processed successfully!',
          });
          navigate('/settings/my-subscription');
        }
      } else {
          showAlterToast({
          icon: 'error',
          title: 'Failed to process payment.',
          text: response.data.message,
        });
      }
    } catch (error) {
      console.error('Error processing payment:', error);
        showAlterToast({
        icon: 'error',
        title: 'An error occurred',
        text: error.response?.data?.message || 'Failed to process payment.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <Payments sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Payment Page
        </Typography>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <PaymentForm
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            file={file}
            setFile={setFile}
            fileType={fileType}
            setFileType={setFileType}
            remarks={remarks}
            setRemarks={setRemarks}
            handleSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <PlanSummary subscription={subscription} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default PaymentPage;