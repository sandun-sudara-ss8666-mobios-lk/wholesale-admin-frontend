import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { WidgetsOutlined } from '@mui/icons-material';
import AddCategory from '../../../components/CategorySetup/AddCategory';
import CategoryList from '../../../components/CategorySetup/CategoryList';
import { apiPost } from '../../../api/apiManager';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCategories = async (pageNumber = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: '/categories/paginated-list',
        requestBody: {
          page: pageNumber,
          limit: 10,
          sortBy: 'modified_datetime',
          order: 'DESC',
          search: '',
        },
      });

      if (response.data.status === 200 && Array.isArray(response.data.data.data)) {
        const formattedCategories = response.data.data.data.map((item) => ({
          id: item.id,
          categoryImage: `${BASE_URL}/media/${item.icon}?type=category`,
          name: item.name,
          priority: item.priority == null ? '' : String(item.priority),
          homeCategoryStatus: item.homeStatus ? 'Active' : 'Inactive',
          banners: item.banners,
        }));
        setCategories(formattedCategories);
        setTotalPages(response.data.data.lastPage); // Use `lastPage` from response
      } else {
        setError(response.message || 'Failed to fetch categories.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories(page);
  }, [page]);

  const handlePageChange = (newPage) => {
    setPage(newPage); // Update the current page
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <WidgetsOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Category
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <AddCategory onCategoryAdded={() => fetchCategories(page)} />
        </Grid>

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
            <CategoryList
              categories={categories}
              page={page}
              setPage={handlePageChange}
              totalPages={totalPages}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default Category;
