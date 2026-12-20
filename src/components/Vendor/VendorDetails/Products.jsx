import {
  alpha,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme
} from '@mui/material';
import NoData from '../../../assets/images/nodata.png';
import PropTypes from 'prop-types';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {useNavigate} from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import {Visibility} from '@mui/icons-material';
import {apiPost} from '../../../api/apiManager.js';
import {showAlterToast} from '../../../utils/swalHelper.js';

function Products({ products, loading, currentPage, totalPages, onPageChange }) {
  const theme = useTheme();
  const navigate = useNavigate();

  const handlePrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const handleViewClick = (product) => {
    navigate(`/in-house-products/products-list/${product.id}/details`);
  };

  const handleDeleteClick = async (productId) => {
    try {
      await apiPost({
        path: '/products/delete',
        requestBody: { product_id: productId },
      });

      showAlterToast({
        icon: 'success',
        title: "Product deleted successfully",
      })
      
      // Refresh the window
      window.location.reload();

    } catch (error) {
      console.error('Error deleting product:', error);
      showAlterToast({
        icon: 'error',
        title: 'Error deleting product:', error,
      })
    }
  };

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
          }}
        >
          Products
        </Typography>
      </Box>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
              <CircularProgress />
            </Box>
          ) : (
            <Table sx={{ width: '100%', minWidth: 750, borderCollapse: 'collapse' }}>
              <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
                <TableRow>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Product</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Reseller&apos;s Selling Price</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Current Stock</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Featured</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Active status</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan="8" sx={{ textAlign: 'center', padding: '20px' }}>
                      <Box>
                        <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px' }} />
                        <Typography variant="body2" color="textSecondary">
                          No Data Found
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product, index) => (
                    <TableRow key={product.id}>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        {index + 1}
                      </TableCell>
                      <TableCell
                        sx={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f0f0f0',
                          fontSize: theme.typography.body2.fontSize,
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.ProductName}
                          style={{ width: '50px', height: '50px', marginRight: '10px', objectFit: 'contain' }}
                        />
                        <span>{product.ProductName}</span>
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        {formatPrice(product.unit_price)}
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        {product.current_stock}
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {product.Featured === 'true' ? (
                            <Typography
                                sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                                }}
                            >
                                True
                            </Typography>
                            ) : (
                            <Typography
                                sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, .2),
                                fontSize: theme.typography.body2.fontSize,
                                }}
                            >
                                False
                            </Typography>
                            )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {product.ActiveStatus === 'true' ? (
                            <Typography
                                sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                                }}
                            >
                                Active
                            </Typography>
                            ) : (
                            <Typography
                                sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, .2),
                                fontSize: theme.typography.body2.fontSize,
                                }}
                            >
                                Inactive
                            </Typography>
                            )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <IconButton
                              onClick={() => handleViewClick(product)}
                            >
                              <Visibility size={20} color='primary'/>
                            </IconButton>
                            <IconButton
                              onClick={() => handleDeleteClick(product.id)}
                            >
                              <DeleteIcon size={20} color='error' />
                            </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Box>

      {/* Pagination Controls */}
      <Box sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'right' }, alignItems: 'center', marginTop: 2 }}>
        <Button onClick={handlePrevPage} disabled={currentPage === 1} sx={{ marginRight: 1 }}>
          <ArrowBackIcon />
        </Button>
        <Typography variant="body1">
          Page {currentPage} of {totalPages}
        </Typography>
        <Button onClick={handleNextPage} disabled={currentPage === totalPages} sx={{ marginLeft: 1 }}>
          <ArrowForwardIcon />
        </Button>
      </Box>
    </Box>
  );
}

Products.propTypes = {
  products: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
};

export default Products;