import { getProductCurrency } from "../../../utils/productCurrency.js";
import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { DisplaySettingsOutlined } from '@mui/icons-material';
import ProductCard from '../../../components/ProductDetails/ProductCard';
import ProductReviewsTable from '../../../components/ProductDetails/ProductReviewsTable';
import VariationTable from '../../../components/ProductDetails/VariationTable';
import { apiPost } from '../../../api/apiManager';
import { useParams } from 'react-router-dom';

function ProductDetails() {
  const [productDetails, setProductDetails] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { id } = useParams();

  const fetchProductDetails = async () => {
    try {
      const response = await apiPost({
        path: '/products/view',
        requestBody: {
          product_id: id,
          page: 1,
          limit: 10,
        },
      });
      setProductDetails(response.data.data);
    } catch (error) {
      console.error('Error fetching product details:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await apiPost({
        path: '/review/get',
        requestBody: {
          product_id: id,
        },
      });
      setReviews(response.data.data);
      setTotalPages(Math.ceil(response.data.data.length / 10)); // Assuming 10 reviews per page
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  useEffect(() => {
    fetchProductDetails();
    fetchReviews();
  }, [id]);

  if (!productDetails) {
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
        <DisplaySettingsOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Product Details
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {/* Product Card */}
        <Grid item xs={12}>
          <ProductCard productDetails={productDetails} />
        </Grid>

        {/* Variation Table */}
        {productDetails.combination && productDetails.combination.length > 0 && (
          <Grid item xs={12}>
            <VariationTable productDetails={productDetails.combination} currency={getProductCurrency(productDetails)} />
          </Grid>
        )}

        {/* Product Reviews Table */}
        <Grid item xs={12}>
          <ProductReviewsTable
            reviews={reviews}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            fetchReviews={fetchReviews}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default ProductDetails;
