import { useState, useEffect } from 'react';
import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import PropTypes from 'prop-types';
import BundleTable from "./BundleTable";
import { apiPost } from '../../../api/apiManager';

function BundleContent({ vendorInfo }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const vendorId = vendorInfo.id;

  useEffect(() => {
    const controller = new AbortController();

    const fetchBundlePackage = async () => {
      // Don't fetch if vendorId isn't available yet
      if (!vendorId) return;

      try {
        setLoading(true);
        const response = await apiPost({
          path: '/bundle-package/list',
          requestBody: {
            page: currentPage,
            limit: 10,
            vendor_id: vendorId
          },
          signal: controller.signal // Pass abort signal
        });

        if (response.data.status === 201) {
          const apiData = response.data.data;
          const transformedPlans = apiData.data
            .filter(plan => plan.is_hidden === "N") // Filter plans where is_hidden is "N"
            .map(plan => ({
              id: plan.id, // Assuming plan has an id field
              title: plan.bundle_package_name,
              price: plan.price,
              product_count: plan.product_count,
              package_color: plan.package_color,
              banner_count: plan.banner_count,
              is_quotation_enabled: plan.is_quotation_enabled,
              is_search_priority_enabled: plan.is_search_priority_enabled,
              is_default: plan.is_default,
              isBestValue: plan.bundle_package_name === 'Premium'
            }));

          setPlans(transformedPlans);
          setTotalPages(apiData.totalPages);
        }
      } catch (err) {
        if (err.name !== 'AbortError') { // Ignore cancellation errors
          setError(err.message || 'Failed to fetch subscription plans');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBundlePackage();

    // Cleanup function to abort pending requests
    return () => controller.abort();

  }, [vendorId, currentPage]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <BundleTable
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

BundleContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default BundleContent;
