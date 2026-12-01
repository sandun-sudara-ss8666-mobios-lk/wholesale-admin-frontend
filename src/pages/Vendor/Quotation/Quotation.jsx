import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import FilterQuotation from '../../../components/Quotation/FilterQuotation';
import QuotationListTable from '../../../components/Quotation/QuotationListTable';
import QuotationBlackIcon from '../../../assets/icons/quotationBlack.png';
import { apiPost } from '../../../api/apiManager';
import { useOrderUserId } from '../../../hooks/useSpecialData';
import { useUserRole } from '../../../hooks/useUserData';

function Quotation() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ user_id: '', quotation_type: '', shop_id: '', date_from: '', date_to: '' });
  const [isLoadingRoleId, setIsLoadingRoleId] = useState(true);

  const vendorId = useOrderUserId();
  const userRole = useUserRole();

  useEffect(() => {
    if (vendorId !== null && userRole !== null) {
      setIsLoadingRoleId(false);
    }
  }, [vendorId, userRole]);

  useEffect(() => {
    if (vendorId === null || userRole === null) return;

    const fetchQuotations = async () => {
      try {
        setLoading(true); // Start loading
        const response = await apiPost({
          path: '/quotation-requests/list',
          requestBody: {
            limit: 10,
            vendor_id: vendorId,
            user_id: filters.user_id,
            quotation_request_type: userRole.toUpperCase(),
            shop_id: filters.shop_id,
            date_from: filters.date_from,
            date_to: filters.date_to,
            page: page,
            name: searchTerm,
          },
        });

        setQuotations(response.data.data.data);
        setTotalPages(response.data.data.totalPages);
      } catch (error) {
        console.error('Error fetching quotations:', error);
        setError(error);
      } finally {
        setLoading(false); // Stop loading whether successful or error
      }
    };

    fetchQuotations();
  }, [page, searchTerm, filters, vendorId, userRole]);

  if (isLoadingRoleId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Typography>Error: {error.message}</Typography>;
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <img src={QuotationBlackIcon} alt="Quotation Icon" style={{ width: 30, height: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Quotation List
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FilterQuotation onFilterSubmit={setFilters} />
        </Grid>
        <Grid item xs={12}>
          <QuotationListTable
            quotations={quotations}
            role={userRole}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            isLoading={loading} // Corrected prop name
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default Quotation;