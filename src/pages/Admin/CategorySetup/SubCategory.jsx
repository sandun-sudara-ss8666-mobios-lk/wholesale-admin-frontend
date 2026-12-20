import {useCallback, useEffect, useState} from 'react';
import {Container, Typography ,Box} from '@mui/material';
import SetSubCategory from '../../../components/CategorySetup/SetSubCategory';
import SubCategoryList from '../../../components/CategorySetup/SubCategoryList';
import {apiPost} from '../../../api/apiManager';
import {ListAltOutlined} from "@mui/icons-material";

function SubCategory() {
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  // Fetch Sub-Categories from API
  const fetchSubCategories = useCallback(async (pageNumber = 1, term = '') => {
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
          categoryName: item.category?.name || '',
          priority: item.priority == null ? '' : String(item.priority),
          homeStatus: Boolean(item.homeStatus),
          banners: item.banners || [],
          categoryid: item.category?.id,
        }));
        setSubCategories(formattedSubCategories);
        setTotalPages(formattedSubCategories.length === 10 ? pageNumber + 1 : pageNumber);
      } else {
        setError(response.message || 'Failed to fetch sub-categories.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching sub-categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch data on component mount
  useEffect(() => {
    fetchSubCategories(page, searchTerm);
  }, [fetchSubCategories, page, searchTerm]);

  const openAddDrawer = () => {
    setSelectedSubCategory(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (item) => {
    setSelectedSubCategory(item);
    setDrawerOpen(true);
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', py: 2, px: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <ListAltOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Sub-category
        </Typography>
      </Box>
      <SubCategoryList
        searchTerm={searchTerm}
        setSearchTerm={(value) => { setPage(1); setSearchTerm(value); }}
        loading={loading}
        error={error}
        subCategories={subCategories}
        page={page}
        setPage={setPage}
        totalPages={totalPages}
        onAdd={openAddDrawer}
        onEdit={openEditDrawer}
        onRefresh={() => fetchSubCategories(page, searchTerm)}
      />
      <SetSubCategory
        open={drawerOpen}
        subCategory={selectedSubCategory}
        onClose={() => setDrawerOpen(false)}
        onSubCategorySaved={() => fetchSubCategories(page, searchTerm)}
      />
    </Container>
  );
}

export default SubCategory;
