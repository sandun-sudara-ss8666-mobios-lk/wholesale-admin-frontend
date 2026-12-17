import { formatProductPrice } from '../../utils/productPricing.js';
import PropTypes from 'prop-types';
import {Box, Button, Chip, Grid, IconButton, Pagination, Switch, Typography, useTheme} from '@mui/material';
import {useState} from 'react';
import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  FolderDelete,
  Visibility as ViewIcon
} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {useNavigate} from 'react-router-dom';
import {apiPost} from '../../api/apiManager';
import {useUserId, useUserRole, useUserType} from '../../hooks/useUserData';
import {confirmDialog, showAlterToast} from "../../utils/swalHelper.js";
import LoadingButton from "../Button/LoadingButton.jsx";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Function to truncate the product name
const truncateName = (name, maxLength) => {
  if (name.length > maxLength) {
    return name.substring(0, maxLength) + '...';
  }
  return name;
};

function ProductListTable({ products, page, totalPages, setPage, searchTerm, setSearchTerm, fetchProducts }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const userRole = useUserRole();
  const userType = useUserType();
  const userId = useUserId();
  const [isLoading, setIsLoading] = useState(false);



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

  const handleExport = async () => {
    setIsLoading(true);
    try {
      // Here we tell API we want a blob back
      const response = await apiPost({
        path: "/products/export",
        requestBody: {
          name: searchTerm || "",
          sort_by: "LATEST",
          status: "ALL",
          vendor_id: userRole === "Admin" ? "" : userId,
          sub_admin_id: userType === "Sub Admin" ? userId : "",
        },
        responseType: "blob",
      });

      // The blob is in `response.data`
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Download it
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "exported_report.xlsx";
      a.click();

      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsLoading(false);
    }
  };


  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleBinClick = () => {
    navigate('/recycle-bin');
  };

  const handleAddProductClick = () => {
    if (userRole === 'Admin') {
      navigate('/in-house-products/add-new-product');
    } else if (userRole === 'Vendor') {
      navigate('/products/add-new-product');
    }
  };

  const handleViewButtonClick = (id) => {
    if (userRole === 'Admin') {
      navigate(`/in-house-products/products-list/${id}/details`);
    } else if (userRole === 'Vendor') {
      navigate(`/products/products-list/${id}/details`);
    }
  };

  const handleEditButtonClick = (id) => {
    if (userRole === 'Vendor') {
      navigate(`/products/edit-product/${id}`);
    }
  };

  const handleDeleteProduct = async (productId) => {
    confirmDialog({
      title: 'Are you sure?',
      text: "This item will be permanently deleted and cannot be recovered",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiPost({
            path: '/products/delete',
            requestBody: { product_id: productId },
          });
          showAlterToast({
            icon: 'success',
            title: 'Product deleted successfully!',
          });
          fetchProducts();
        } catch {
          showAlterToast({
            icon: 'error',
            title: 'There was an error deleting the product.',
          });
        }
      }
    });
  };

  const handleStatusChange = async (productId, status) => {
    try {
      await apiPost({
        path: '/products/status/update',
        requestBody: {
          product_id: productId,
          status: status ? 'ACTIVE' : 'INACTIVE',
        },
      });
      showAlterToast({
        icon: 'success',
        title: 'Product status updated successfully!',
      });
      fetchProducts();
    } catch {
      showAlterToast({
        icon: 'error',
        title: 'There was an error updating the product status.',
      });
    }
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="right" sx={{ marginBottom: 2 }}>
        {/* Bin Button on the Left */}
        {/*<Grid item>*/}
        {/*  <Button*/}
        {/*    variant="contained"*/}
        {/*    onClick={handleBinClick}*/}
        {/*    sx={{*/}
        {/*      paddingRight: 2,*/}
        {/*      display: 'flex',*/}
        {/*      height: '36px',*/}
        {/*      alignItems: 'center',*/}
        {/*      justifyContent: 'center',*/}
        {/*      fontWeight: theme.typography.button.fontWeight,*/}
        {/*      fontSize: theme.typography.button.fontSize,*/}
        {/*    }}*/}
        {/*    startIcon={<FolderDelete />} */}
        {/*  >*/}
        {/*    Bin*/}
        {/*  </Button>*/}
        {/*</Grid>*/}

        {/* Search Field, Export Button, and Add Product Button on the Right */}
        <Grid
          item
          xs={12}
          sm="auto"
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: { xs: 1.5, sm: 0 },
          }}
        >
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 0 } }}>
            <LoadingButton
                variant="outlined"
                isLoading={isLoading}
                text={"Export"}
                prefixIcon={DownloadIcon}
                onClick={handleExport}
                sx={{
                  marginLeft: { xs: 0, sm: 2 },
                  width: { xs: userRole !== 'Admin' ? 'auto' : '100%', sm: '130px' },
                  flex: { xs: userRole !== 'Admin' ? 1 : 'none', sm: 'none' },
                }}
            />


            {userRole !== 'Admin' && (
              <Button
                variant="contained"
                onClick={handleAddProductClick}
                sx={{
                  marginLeft: { xs: 0, sm: 2 },
                  paddingRight: 2,
                  display: 'flex',
                  height: '36px',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: { xs: 'auto', sm: '200px' },
                  flex: { xs: 1, sm: 'none' },
                  whiteSpace: 'nowrap',
                  fontWeight: theme.typography.button.fontWeight,
                  fontSize: theme.typography.button.fontSize,
                }}
              >
                Add Product
              </Button>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Product Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Unit Price</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Quantity</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Active Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Approve Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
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
                     {formatProductPrice(product)}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {product.current_stock}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      <Switch
                        checked={product.status}
                        onChange={() => handleStatusChange(product.id, !product.status)}
                      />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>{getStatusChip(product.is_approved)}</td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <IconButton onClick={() => handleViewButtonClick(product.id)} color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                        <ViewIcon />
                      </IconButton>
                      {userRole === 'Vendor' && (
                        <IconButton onClick={() => handleEditButtonClick(product.id)} color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                          <EditIcon />
                        </IconButton>
                      )}
                      <IconButton color="error" sx={{ marginRight: 1, '&:focus': { outline: 'none'}}} onClick={() => handleDeleteProduct(product.id)}>
                        <DeleteIcon />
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
          sx={{
            marginTop: 2,
            display: 'flex',
            justifyContent: 'center',
            '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' },
            '&:focus': { outline: 'none' },
          }}
        />
      )}
    </Box>
  );
}

ProductListTable.propTypes = {
  products: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  fetchProducts: PropTypes.func.isRequired, // Add fetchProducts to propTypes
};

export default ProductListTable;
