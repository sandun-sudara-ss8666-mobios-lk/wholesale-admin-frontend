import { useState, useEffect, useRef } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { OtherHousesOutlined } from '@mui/icons-material';
import CategoryBannerSetupTable from '../../../components/BannerSetup/CategoryBannerSetupTable';
import { apiPost } from '../../../api/apiManager';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function CategoryBannerSetup() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Ref to store the previous selected category
  const prevCategoryRef = useRef(null);

  // Fetch banners based on category ID
  const fetchBanners = async (categoryId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiPost({
        path: '/category-banner/list/wihtout-parents',
        requestBody: {
          page: page.toString(),
          limit: 10,
        },
      });
      setTotalPages(response.data.data.totalPages);

      if (response.data.status === 200 && Array.isArray(response.data.data.data)) {
        const formattedBanners = response.data.data.data.map((item) => ({
          id: item.id,
          imageUrl: item.image.startsWith('http') ? item.image : `${BASE_URL}/media/${item.image}?type=category`,
          isActive: item.is_active,
          isDefault: false,
          type: item.type,
          url: item.url,
          click_action: item.click_action,
        }));
        setBanners(formattedBanners);
        prevCategoryRef.current = categoryId;
      } else {
        setError(response.message || 'Failed to fetch banners.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching banners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners(selectedCategory ? selectedCategory.value : 22);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, page]); // Fetch banners when either selectedCategory or page changes

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <OtherHousesOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Category Banner Setup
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
            <CategoryBannerSetupTable
              banners={banners}
              page={page}
              totalPages={totalPages}
              setPage={setPage}
              shopId={''}
              isCategory={true}
              selectedCategory={selectedCategory}
              onCategorySelect={setSelectedCategory}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default CategoryBannerSetup;
