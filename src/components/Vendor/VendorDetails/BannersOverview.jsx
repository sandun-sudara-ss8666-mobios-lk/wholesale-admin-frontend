import { Box, CircularProgress, Typography } from "@mui/material";
import PropTypes from 'prop-types';
import ShopDetails from "./ShopDetails";
import BannerOverviewTable from "./BannerOverviewTable";
import { useEffect, useState } from 'react';
import { apiPost } from '../../../api/apiManager';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function BannersOverview({ vendorInfo }) {
  const [banner, setBanner] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    const fetchBanners = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiPost({
          path: '/shop-banner/list',
          requestBody: { 
            shop_id: vendorInfo?.shop?.id,
            page: currentPage,
            limit: itemsPerPage
          },
        });

        if (response.data.status === 200) {
          const formattedBanners = response.data.data.data.map((item) => ({
            id: item.id,
            imageUrl: item.banner_image,
            isActive: item.is_active,
            type: item.type,
            url: item.url,
            click_action: item.click_action,
          }));
          setBanner(formattedBanners);
          setTotalPages(response.data.total_pages); // Adjust based on API response
        }
      } catch (err) {
        console.error('API Fetch Error:', err);
        setError(err.message || 'An error occurred while fetching banners.');
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, [vendorInfo.shop.id, currentPage, itemsPerPage]);

  const handlePageChange = (event, newPage) => {
    setCurrentPage(newPage);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <Typography variant="h5" color="error" textAlign="center">
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <ShopDetails vendorInfo={vendorInfo} />
      <BannerOverviewTable
        banner={banner}
        vendorInfo={vendorInfo}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        itemsPerPage={itemsPerPage}
      />
    </Box>
  );
}
BannersOverview.propTypes = {
  vendorInfo: PropTypes.shape({
    id: PropTypes.number.isRequired,
    shop: PropTypes.shape({
      id: PropTypes.number.isRequired,
    }).isRequired,
  }).isRequired,
};

export default BannersOverview;