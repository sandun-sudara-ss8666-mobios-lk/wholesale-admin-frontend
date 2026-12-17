// Imports
import {useEffect, useState} from 'react';
import {Box, Container, Grid, Typography, useTheme} from '@mui/material';
import {ListAltOutlined} from '@mui/icons-material';
import BrandListTable from '../../../components/Tables/BrandListTable';
import {apiPost} from '../../../api/apiManager';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";

// Import environment variable
const BASE_URL = import.meta.env.VITE_BASE_URL;

function BrandList() {
  const [brands, setBrands] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const theme = useTheme();

  const fetchBrands = async (pageNumber = 1) => {
    setLoading(true);
    setError(null);

    const requestBody = {
      limit,
      page: pageNumber,
      name: searchTerm || "",
    };

    try {
      const response = await apiPost({
        path: '/brands/paginated-list',
        requestBody: requestBody, // Use `params` for GET requests
      });


      if (response.data.status === 200 && response.data?.data) {
        const { data, totalPages } = response.data.data;
        


        const formattedBrands = data.map((item) => ({
          id: item.id,
          logoUrl: item.image
            ? `${BASE_URL}/media/${item.image}?type=brand`
            : 'default-logo-url.jpg',
          name: item.name || 'Unknown Brand',
          totalProducts: item.total_products || 0,
          totalOrders: item.total_orders || 0,
          status: item.status === 1,
          createdAt: item.created_datetime || 'N/A',
          imageAltText: item.imageAltText || 'Brand Alt Text',
        }));

        setBrands(formattedBrands);
        setTotalPages(totalPages || 1);
      } else {
        throw new Error(response.message || 'Failed to fetch brands.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err); // Debugging errors
      setError(err.response?.data?.message || 'An error occurred while fetching brands.');
    } finally {
      setLoading(false);
    }
  };

  const deleteBrand = async (id) => {
    confirmDialog({
        title: 'Are you sure?',
        text: 'This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, cancel!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            const response = await apiPost({
              path: `/brands/delete`,
              requestBody: { id: id },
            });
            if (response.data.status === 200) {
              showAlterToast({
                icon: 'success',
                title: 'Brand has been deleted.',
              })
              setBrands((prevBrands) => prevBrands.filter((brand) => brand.id !== id));
            } else {
              showAlterToast({
                icon: 'error',
                title: 'Failed to delete the Brand.',
              })
              throw new Error(response.message || 'Failed to delete the brand.');
            }
          } catch (error) {
            showAlterToast({
              icon: 'error',
              title: 'There was an error deleting the Brand.',
            })
            setError(error.response?.data?.message || 'An error occurred while deleting the brand.');
          }
        }
      });
    };

  useEffect(() => {
    fetchBrands(page);
  }, [page, searchTerm, limit]);

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <ListAltOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Brand List
        </Typography>
      </Box>

      {/* Brand List Table */}
      <Grid item xs={12}>


        <BrandListTable
            setSearchTerm={(value) => {
              setPage(1);
              setSearchTerm(value);
            }}
            searchTerm={searchTerm}
            deleteBrand={deleteBrand}
            brands={brands}
            page={page}
            limit={limit}
            setLimit={setLimit}
            fetchBrands={fetchBrands}
            setPage={setPage}
            totalPages={totalPages}
            loading={loading}
          />
      </Grid>
    </Container>
  );
}

export default BrandList;
