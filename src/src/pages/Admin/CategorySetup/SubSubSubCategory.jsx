import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { FormatListBulletedOutlined } from '@mui/icons-material';
import SetSubSubSubCategory from '../../../components/CategorySetup/SetSubSubSubCategory';
import SubSubSubCategoryList from '../../../components/CategorySetup/SubSubSubCategoryList';
import { apiPost } from '../../../api/apiManager';

function SubSubSubCategory() {
  const [subSubSubCategories, setSubSubSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch SubSubSub Categories from API
  const fetchSubSubSubCategories = async (pageNumber = 1 , term) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: '/sub-sub-sub-category/paginated-list',
        requestBody: {
          page: pageNumber,
          limit: 10,
          sortBy: 'modified_datetime',
          order: 'DESC',
          search: term || "",
        },
      });

      if (response.data.status === 200 && Array.isArray(response.data.data)) {
        const formattedData = response.data.data.map((item) => ({
          id: item.id,
          subSubSubCategoryName: item.name,
          subSubCategoryName: item.subSubCategory.name,
          subCategoryName: item.subSubCategory.subCategory.name,
          categoryName: item.subSubCategory.subCategory.category.name,
          priority: item.priority.toString(),
          banners: item.banners,
          subSubCategoryId: item.subSubCategory.id,
          subCategoryId: item.subSubCategory.subCategory.id,
          categoryId: item.subSubCategory.subCategory.category.id,
          
        }));
        setSubSubSubCategories(formattedData);
        setTotalPages(Math.ceil(response.data.total / 10));
      } else {
        setError(response.message || 'Failed to fetch sub-sub-sub categories.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching sub-sub-sub categories.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount and when `page` changes
  useEffect(() => {
    fetchSubSubSubCategories(page , searchTerm);
  }, [page ,searchTerm]);

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <FormatListBulletedOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Sub Sub Sub Category
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
          <SetSubSubSubCategory onSubSubSubCategoryAdded={() => fetchSubSubSubCategories(page)} />
        </Grid>

        {/* Order List Component */}
        <Grid item xs={12}>

            <SubSubSubCategoryList 
              subCategories={subSubSubCategories} 
              page={page} 
              setPage={setPage} 
              totalPages={totalPages}
              setSearchTerm={setSearchTerm}
              searchTerm={searchTerm}
              loading={loading}
            />
        </Grid>
      </Grid>
    </Container>
  );
}

export default SubSubSubCategory;
