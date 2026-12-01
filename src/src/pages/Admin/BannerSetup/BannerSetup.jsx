import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { OtherHousesOutlined } from '@mui/icons-material';
import BannerSetupTable from '../../../components/BannerSetup/BannerSetupTable';
import { apiPost } from '../../../api/apiManager';
import { useUserRole } from '../../../hooks/useUserData';
import { useOrderShopId } from '../../../hooks/useSpecialData';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function BannerSetup() {
  
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(10);

  const userRole = useUserRole();
  const shopId = useOrderShopId();
  const navigate = useNavigate();

  const fetchBanners = async () => {
    setLoading(true);
    setError(null);
  
    try {
      let response;
      const paginationParams = {
        page: currentPage,
        limit: itemsPerPage
      };
  
      if (userRole === 'Admin') {
        response = await apiPost({ 
          path: '/admin-banner/list',
          requestBody: paginationParams
        });
        
        if (response.data.status === 200) {
          const formattedBanners = response.data.data.map((item) => ({
            id: item.id,
            imageUrl: `${BASE_URL}/media/${item.banner_image}?type=banner`,
            isActive: item.is_active,
            status: item.is_approved,
            url: item.url,
            click_action: item.click_action,
          }));
          setBanners(formattedBanners);
          setTotalPages(1); // Admin response doesn't show pagination data in example
        }
      } 
      else if (userRole === 'Vendor') {
        response = await apiPost({
          path: '/shop-banner/list',
          requestBody: { 
            shop_id: shopId,
            ...paginationParams
          },
        });
  
        if (response.data.status === 200) {
          const formattedBanners = response.data.data.data.map((item) => ({
            id: item.id,
            imageUrl: `${BASE_URL}/media/${item.banner_image}?type=banner`,
            isActive: item.is_active,
            status: item.is_approved,
            url: item.url,
            click_action: item.click_action,
          }));
          setBanners(formattedBanners);
          setTotalPages(response.data.data.totalPages);
        }
      }
      else {
        navigate('/dashboard');
        return;
      }

    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching banners.');
    } finally {
      setTimeout(() => {
        setLoading(false); // Set loading to false when data is available
      }, 2000)
    }
  };

  useEffect(() => {
    if ((userRole === 'Admin' || userRole === 'Vendor') && shopId !== null) {
      fetchBanners();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole, shopId]);

  const handlePageChange = (event, newPage) => {
    setCurrentPage(newPage);
  };

  if (shopId === null || userRole === null) {
    return (
      <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <OtherHousesOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Main Banner Setup
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Typography color="error" textAlign="center">
              {error}
            </Typography>
          ) : (
            // Pass control to BannerSetupTable
            <BannerSetupTable
              banners={banners}
              userRole={userRole}
              shopId={shopId}
              isCategory={false}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
              fetchBanners={fetchBanners}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default BannerSetup;
