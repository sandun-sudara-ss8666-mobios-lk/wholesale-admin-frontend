import { useEffect, useState } from 'react';
import {Box, Container, Typography} from '@mui/material';
import AddCategory from '../../../components/CategorySetup/AddCategory';
import CategoryList from '../../../components/CategorySetup/CategoryList';
import { apiPost } from '../../../api/apiManager';
import {CategoryOutlined, ListAltOutlined} from "@mui/icons-material";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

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

      const result = response.data.data;
      if (response.data.status === 200 && Array.isArray(result.data)) {
        setCategories(result.data.map((item) => ({
          id: item.id,
          categoryImage: item.icon ? `${BASE_URL}/media/${item.icon}?type=category` : '',
          name: item.name,
          priority: item.priority == null ? '' : String(item.priority),
          homeStatus: Boolean(item.homeStatus),
          banners: item.banners || [],
        })));
        setTotalPages(result.lastPage || 1);
        setTotalCount(result.total || 0);
      } else {
        setError(response.data?.message || 'Failed to fetch categories.');
      }
    } catch (requestError) {
      console.error('API Fetch Error:', requestError);
      setError(requestError.message || 'An error occurred while fetching categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories(page);
  }, [page]);

  const openAddDrawer = () => {
    setSelectedCategory(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (category) => {
    setSelectedCategory(category);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedCategory(null);
  };

  return (
    <Container maxWidth={false} sx={{ py: 2, px: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <CategoryOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Category
        </Typography>
      </Box>
      <CategoryList
        categories={categories}
        loading={loading}
        page={page}
        setPage={setPage}
        totalPages={totalPages}
        totalCount={totalCount}
        onAdd={openAddDrawer}
        onEdit={openEditDrawer}
        onRefresh={() => fetchCategories(page)}
      />
      {error && !loading && categories.length === 0 && <Container><Typography color="error">{error}</Typography></Container>}
      <AddCategory
        open={drawerOpen}
        category={selectedCategory}
        onClose={closeDrawer}
        onCategoryAdded={() => fetchCategories(page)}
      />
    </Container>
  );
}

export default Category;
