import { useState, useEffect } from 'react';
import axios from 'axios';
import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import PropTypes from 'prop-types';
import SubscriptionTable from "./SubscriptionTable";
import { apiPost } from '../../../api/apiManager';
import { normalizeActiveSubscriptionPlans } from '../../Settings/BundlesAndSubscriptions/subscriptionPlanDisplay';

function SubscriptionContent({ vendorInfo }) {

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const vendorId = vendorInfo?.id;

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubscriptionPlans = async () => {

      // Don't fetch if vendorId isn't available yet
      if (!vendorId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await apiPost({
          path: '/subscription-plan/list',
          requestBody: {
            page: currentPage,
            limit: 20,
            is_active: true,
          },
          signal: controller.signal // Pass abort signal
        });

        if (controller.signal.aborted) return;

        if (response.data.status === 201 || response.data.status === 200) {
          const apiData = response.data.data;
          const transformedPlans = normalizeActiveSubscriptionPlans(apiData.data);

          setPlans(transformedPlans);
          setTotalPages(apiData.totalPages || 1);
        } else {
          setError(response.data?.message || 'Failed to fetch subscription plans');
        }
      } catch (err) {
        if (
          axios.isCancel(err) ||
          err?.name === 'AbortError' ||
          err?.name === 'CanceledError' ||
          err?.code === 'ERR_CANCELED'
        ) {
          // Ignore cancellation errors (e.g. React StrictMode remount or tab switch)
          return;
        }
        setError(err.message || 'Failed to fetch subscription plans');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSubscriptionPlans();

    // Cleanup function to abort pending requests
    return () => controller.abort();

  }, [vendorId, currentPage]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <SubscriptionTable
        plans={plans}
        loading={loading}
        error={error}
        setCurrentPage={setCurrentPage}
        currentPage={currentPage}
        totalPages={totalPages}
        vendorInfo={vendorInfo}
      />
    </Box>
  );
}

SubscriptionContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default SubscriptionContent;
