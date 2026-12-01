import {Box, Button, CircularProgress, Container, Grid, Typography, useTheme} from "@mui/material";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import PackageCard from '../../Settings/BundlesAndSubscriptions/PackageCard';
import PropTypes from 'prop-types';
import {apiPost} from '../../../api/apiManager';
import {useEffect, useState} from 'react';
import {showAlterToast} from "../../../utils/swalHelper.js";
import {normalizeSubscriptionPlan} from "../../Settings/BundlesAndSubscriptions/subscriptionPlanDisplay";

function SubscriptionTable({ plans, loading, error, currentPage, setCurrentPage, totalPages, vendorInfo }) {
  const theme = useTheme();
  const [currentSubscription, setCurrentSubscription] = useState(null);

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        const response = await apiPost({
          path: '/vendor/view',
          requestBody: {
            id: vendorInfo.id,
          },
        });

        if (response.data.status === 201) {
          const subscriptionData = response.data.data.subscriptionPlan;
          const billingDate = new Date(response.data.data.billing_date);

          // Calculate the expireDate by adding subscription days to billing date
          const expireDate = new Date(billingDate);
          expireDate.setDate(expireDate.getDate() + subscriptionData.subscription_days);

          // Calculate the payment reminder date
          const paymentReminderDate = new Date(expireDate);
          paymentReminderDate.setDate(expireDate.getDate() - subscriptionData.payment_reminder_days);

          // Calculate the grace period end date
          const gracePeriodEndDate = new Date(expireDate);
          gracePeriodEndDate.setDate(expireDate.getDate() + subscriptionData.grace_period_days);

          // Format the dates to DD/MM/YYYY
          const formatDate = (date) => {
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}/${month}/${year}`;
          };

          const formattedExpireDate = formatDate(expireDate);
          const formattedPaymentReminderDate = formatDate(paymentReminderDate);
          const formattedGracePeriodEndDate = formatDate(gracePeriodEndDate);

          setCurrentSubscription({
            ...normalizeSubscriptionPlan(subscriptionData),
            expireDate: formattedExpireDate,
            paymentReminderDate: formattedPaymentReminderDate,
            gracePeriodEndDate: formattedGracePeriodEndDate,
          });
        } else {
          console.error('Failed to fetch vendor data:', response.data.message);
        }
      } catch (err) {
        console.error('API Fetch Error:', err);
      }
    };

    fetchVendorData();
  }, [vendorInfo.id]);

  const handleAssign = async (pkg) => {
    try {
      const response = await apiPost({
        path: '/vendor/subscription/change',
        requestBody: {
          vendor_id: vendorInfo.id,
          subscription_plan_id: pkg.id,
        },
      });

      if (response.data.status === 201) {
          showAlterToast({
          icon: 'success',
              title: 'Subscription plan assigned successfully!',
        });
        console.log('Subscription plan assigned:', response.data.data);
        window.location.reload();
      } else {
        const errorMessage = response.data.message || 'Failed to assign subscription plan.';
          showAlterToast({
          icon: 'error',
              title: errorMessage,
        });
        console.error('Failed to assign subscription plan:', errorMessage);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred while assigning the subscription plan.';
        showAlterToast({
        icon: 'error',
            title: errorMessage,
      });
      console.error('API Fetch Error:', errorMessage);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <Typography color="error">{error}</Typography>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
          }}
        >
          Current Subscription Plan
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', marginTop: 2 }}>
        <Grid container spacing={3} justifyContent="left">
          <Grid item xs={12} sm={6} md={3}>
            <PackageCard
              pkg={{
                ...currentSubscription,
                isBestValue: false,
                isActive: true,
                expireDate: currentSubscription?.expireDate || 'N/A',
                paymentReminderDate: currentSubscription?.paymentReminderDate || 'N/A',
                gracePeriodEndDate: currentSubscription?.gracePeriodEndDate || 'N/A',
              }}
            />
          </Grid>
        </Grid>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
          }}
        >
          Other Subscription Plans
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', marginTop: 2 }}>
        <Grid container spacing={3} justifyContent="left">
          {plans.map((pkg) => (
            <Grid item key={pkg.id} xs={12} sm={6} md={3}>
              <PackageCard pkg={pkg} onAssign={handleAssign} />
            </Grid>
          ))}
        </Grid>
        {/* Pagination Controls */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, gap: 2 }}>
          <Button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <ArrowBackIosIcon />
          </Button>
          <Typography variant="body1" sx={{ alignSelf: 'center' }}>
            Page {currentPage} of {totalPages}
          </Typography>
          <Button
            onClick={() => setCurrentPage(prev => prev + 1)}
            disabled={currentPage === totalPages}
          >
            <ArrowForwardIosIcon />
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

SubscriptionTable.propTypes = {
  plans: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  currentPage: PropTypes.number.isRequired,
  setCurrentPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  vendorInfo: PropTypes.object.isRequired,
};

export default SubscriptionTable;
