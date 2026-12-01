import PropTypes from 'prop-types';
import {Box, Chip, Grid, IconButton, Pagination, Typography, useTheme} from '@mui/material';
import {
  DeleteForever as DeleteForeverIcon,
  Edit as EditIcon,
  Restore as RestoreIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {apiPost} from '../../api/apiManager';
import {useNavigate} from 'react-router-dom';
import {useUserRole} from '../../hooks/useUserData';
import {confirmDialog, showAlterToast} from '../../utils/swalHelper.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Function to truncate the product name
const truncateName = (name, maxLength) => {
  if (name.length > maxLength) {
    return name.substring(0, maxLength) + '...';
  }
  return name;
};

function RecycleBinTable({ products, page, totalPages, setPage, searchTerm, setSearchTerm, fetchProducts }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const userRole = useUserRole();

  // Helper Function to Format Price in Sri Lankan Rupees
  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const getStatusChip = (status) => {
    const formatStatus = (status) =>
      status
        .replace(/_/g, ' ') // Replace underscores with spaces
        .toLowerCase() // Convert to lowercase
        .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize the first letter of each word

    let color;
    switch (status) {
      case 'PENDING':
        color = theme.palette.warning.light;
        break;
      case 'REJECTED':
        color = theme.palette.error.dark;
        break;
      case 'APPROVED':
        color = theme.palette.success.light;
        break;
      default:
        color = 'default';
        break;
    }

    return (
      <Chip
        label={formatStatus(status)}
        size="small"
        sx={{ textTransform: 'none', color: 'white', bgcolor: `${color}` }}
      />
    );
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleRestoreProduct = async (productId) => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'You want to restore this product!',
      confirmButtonText: 'Yes, restore it!',
      cancelButtonText: 'No, cancel!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiPost({
            path: '/products/restore',
            requestBody: { product_id: productId },
          });
          // Swal.fire({ icon: 'success', title: 'Restored successfully!' });
          showAlterToast({icon: 'success', title: 'Restored successfully!'});
          fetchProducts();
        } catch {
          showAlterToast({
            icon: 'error',
            title: 'There was an error restoring the product.',
          });
        }
      }
    });
  };

  const handlePermanentDeleteProduct = async (productId) => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'This action cannot be undone.',
      confirmButtonText: 'Yes, delete!',
      cancelButtonText: 'Cancel'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiPost({
            path: '/products/permanent-delete',
            requestBody: { product_id: productId },
          });
          showAlterToast({
            icon: 'success',
            title: 'Product permanently deleted successfully!',
          });
          fetchProducts();
        } catch {
          showAlterToast({
            icon: 'error',
            title: 'There was an error deleting the product permanently.',
          });
        }
      }
    });
  };

    const handleEditButtonClick = (id) => {
    if (userRole === 'Admin') {
      navigate(`/in-house-products/edit-product/${id}`);
    } else if (userRole === 'Vendor') {
      navigate(`/products/edit-product/${id}`);
    }
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        {/* Search Field on the Right */}
        <Grid item sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'flex-end' }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />
        </Grid>
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Product Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Product Type</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Unit Price</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Quantity</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Move</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Approve Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                products.map((product, index) => (
                  <tr key={product.id}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={`${BASE_URL}/media/${product.thumbnail}?type=brand`}
                        alt={product.name}
                        style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '10px' }}
                      />
                      <span>{truncateName(product.name, 30)}</span>
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {product.product_type?.name || 'Unknown Type'}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {formatPrice(product.unit_price)}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {product.current_stock}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      <IconButton onClick={() => handleRestoreProduct(product.id)} color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                        <RestoreIcon />
                      </IconButton>
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>{getStatusChip(product.is_approved)}</td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                        <ViewIcon />
                      </IconButton>
                      <IconButton onClick={() => handleEditButtonClick(product.id)} color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" sx={{ marginRight: 1, '&:focus': { outline: 'none'}}} onClick={() => handlePermanentDeleteProduct(product.id)}>
                        <DeleteForeverIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      {/* Pagination Section */}
      {products.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{ marginTop: 2, display: 'flex', justifyContent: 'center', '&:focus': { outline: 'none'} }}
        />
      )}
    </Box>
  );
}

RecycleBinTable.propTypes = {
  products: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  fetchProducts: PropTypes.func.isRequired,
};

export default RecycleBinTable;
