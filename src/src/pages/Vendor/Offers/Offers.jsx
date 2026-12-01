import { useState, useEffect } from 'react';
import { Box, CircularProgress, Container, Grid, Typography } from '@mui/material';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import OffersTable from '../../../components/Offers/OffersTable';
import { apiGet } from '../../../api/apiManager';

function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOffers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiGet({ path: '/offer/my-offers' });

      if (response?.data?.status === 200 || response?.data?.status === 201) {
        const data = response.data.data;
        // Handle both paginated and non-paginated response shapes
        if (Array.isArray(data)) {
          setOffers(data);
          setTotalPages(1);
        } else if (data?.data) {
          setOffers(data.data);
          setTotalPages(data.totalPages ?? 1);
        } else {
          setOffers([]);
        }
      } else {
        setError(response?.data?.message || 'Failed to fetch offers.');
      }
    } catch (err) {
      console.error('Error fetching offers:', err);
      setError('An error occurred while fetching offers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handlePageChange = (event, newPage) => {
    setCurrentPage(newPage);
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <LocalOfferOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Offers
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="error">{error}</Typography>
            </Box>
          ) : (
            <OffersTable
              offers={offers}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              fetchOffers={fetchOffers}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default Offers;
