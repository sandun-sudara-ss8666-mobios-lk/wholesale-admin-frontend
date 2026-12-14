import {useEffect, useState} from 'react';
import {Box, Container, Grid, Typography} from '@mui/material';
import {FormatListBulletedOutlined} from '@mui/icons-material';
import SetSubCategory from '../../../components/CategorySetup/SetSubCategory';
import SubCategoryList from '../../../components/CategorySetup/SubCategoryList';
import {apiPost} from '../../../api/apiManager';

function SubCategory() {
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch Sub-Categories from API
  const fetchSubCategories = async (pageNumber = 1, term) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: '/sub-category/paginated-list',
        requestBody: {
          page: pageNumber,
          limit: 10,
          sortBy: 'modified_datetime',
          order: 'DESC',
          search: term || ""
        },
      });

      if (response.data.status === 200 && Array.isArray(response.data.data)) {
        const formattedSubCategories = response.data.data.map((item) => ({
          id: item.id,
          subCategoryName: item.name,
          categoryName: item.category.name,
          priority: item.priority == null ? '' : String(item.priority),
          banners: item.banners,
          categoryid: item.category.id,
        }));
        setSubCategories(formattedSubCategories);
        setTotalPages(Math.ceil(response.total / 10));
      } else {
        setError(response.message || 'Failed to fetch sub-categories.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching sub-categories.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchSubCategories(page, searchTerm);
  }, [page, searchTerm]);

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <FormatListBulletedOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Sub Category
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
          <SetSubCategory onSubCategoryAdded={() => fetchSubCategories(page)} />
        </Grid>

        {/* Order List Component */}
        <Grid item xs={12}>

          <SubCategoryList
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              loading={loading}
              subCategories={subCategories} 
              page={page} 
              setPage={setPage} 
              totalPages={totalPages} 
            />
        </Grid>
      </Grid>
    </Container>
  );
}

export default SubCategory;
