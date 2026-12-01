import { useEffect, useState } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { OtherHousesOutlined } from '@mui/icons-material';
import FilterProducts from '../../../components/InHouseProduct/FilterProducts';
import ProductListTable from '../../../components/InHouseProduct/ProductListTable';
import { apiPost } from '../../../api/apiManager';
import { useUserId,useUserRole, useUserType, } from '../../../hooks/useUserData';

function ProductsList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ brand: '', category: '', subCategory: '', subSubCategory: '' });
  const userId = useUserId();
  const [isUserIdReady, setIsUserIdReady] = useState(false);
  const userRole = useUserRole(); // Get user role
   const userType = useUserType();

  useEffect(() => {
    if (userId) {
      setIsUserIdReady(true);
    }
  }, [userId]);

  const fetchProducts = async () => {
    try {
      const requestBody = {
        name: searchTerm || '',
        brand_id: filter.brand || '',
        category_id: filter.category || '',
        sub_category_id: filter.subCategory || '',
        sub_sub_category_id: filter.subSubCategory || '',
        sort_by: "LATEST",
        status: "ALL",
        page: page.toString(),
        limit: '10',
        vendor_id: userRole === 'Admin' ? '' : userId,
        sub_admin_id: userType === "Sub Admin" ? userId : "",
      };

      const response = await apiPost({
        path: '/products/list',
        requestBody,
      });

      setProducts(response.data.data.data);
      setTotalPages(response.data.data.totalPages);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isUserIdReady) {
      fetchProducts();
    }
  }, [page, searchTerm, filter, isUserIdReady, userRole]); // Add userRole to the dependency array

  const handleFilterSubmit = (data) => {
    setFilter(data);
  };

  if (!isUserIdReady) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (loading) {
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
        <OtherHousesOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Product List
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FilterProducts
            onFilterSubmit={handleFilterSubmit}
            vendorId={userRole === 'Admin' ? '' : userId}
          />
        </Grid>

        <Grid item xs={12}>
          <ProductListTable
            products={products}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            fetchProducts={fetchProducts}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default ProductsList;
