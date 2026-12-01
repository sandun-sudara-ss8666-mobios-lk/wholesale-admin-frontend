import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { FolderDelete } from '@mui/icons-material';
import RecycleBinTable from '../../../components/RecycleBin/RecycleBinTable';
import { apiPost } from '../../../api/apiManager';
import { useUserId } from '../../../hooks/useUserData';

const RecycleBin = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true); // State to track loading
  const userId = useUserId();

  const fetchProducts = async () => {
    try {
      const response = await apiPost({
        path: '/products/list',
        requestBody: {
          vendor_id: userId,
          type: "RECYCLE_BIN",
          page: page.toString(),
          limit: 10,
          search: searchTerm,
        },
      });

      setProducts(response.data.data.data);
      setTotalPages(response.data.data.totalPages);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setIsLoading(false); // Set loading to false after fetching products
    }
  };

  useEffect(() => {
    if (userId) {
      fetchProducts();
    }
  }, [page, searchTerm, userId]);

  useEffect(() => {
    if (userId) {
      setIsLoading(false); // Set loading to false once userId is received
    }
  }, [userId]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <FolderDelete sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Recycle Bin
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <RecycleBinTable
            products={products}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            fetchProducts={fetchProducts} // Pass the fetchProducts function as a prop
          />
        </Grid>
      </Grid>
    </Container>
  );
};

export default RecycleBin;
