import {useEffect, useState} from 'react';
import {Box, Container, Grid, Typography} from '@mui/material';
import {FormatListBulletedOutlined} from '@mui/icons-material';
import SetSubSubCategory from '../../../components/CategorySetup/SetSubSubCategory';
import SubSubCategoryList from '../../../components/CategorySetup/SubSubCategoryList';
import {apiPost} from '../../../api/apiManager';

function SubSubCategory() {
  const [subSubCategories, setSubSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch Sub Sub Categories from API
  const fetchSubSubCategories = async (pageNumber = 1, term) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: '/sub-sub-category/paginated-list',
        requestBody: {
          page: pageNumber,
          limit: 10,
          sortBy: 'modified_datetime',
          order: 'DESC',
          search: term || ""
        },
      });

      if (response.data.status === 200 && Array.isArray(response.data.data)) {
        const formattedSubSubCategories = response.data.data.map((item) => ({
          id: item.id,
          subSubCategoryName: item.name,
          subCategoryName: item.subCategory.name,
          categoryName: item.subCategory.category.name,
          priority: item.priority.toString(),
          banners: item.banners,
          subCategoryId: item.subCategory.id,
          categoryId: item.subCategory.category.id,
        }));
        setSubSubCategories(formattedSubSubCategories);
        setTotalPages(Math.ceil(response.data.length / 10));
      } else {
        setError(response.message || 'Failed to fetch sub sub categories.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching sub sub categories.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchSubSubCategories(page, searchTerm);
  }, [page, searchTerm]);

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <FormatListBulletedOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Sub Sub Category
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
          <SetSubSubCategory onSubSubCategoryAdded={() => fetchSubSubCategories(page)} />
        </Grid>

        {/* Order List Component */}
        <Grid item xs={12}>
          <SubSubCategoryList
            subCategories={subSubCategories}
            page={page}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            setPage={setPage}
            totalPages={totalPages}
            loading={loading}
            error={error}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default SubSubCategory;
