import { formatProductPrice } from '../../utils/productPricing.js';
import PropTypes from 'prop-types';
import {Box, Chip, Grid, IconButton, Pagination, Typography, useTheme} from '@mui/material';
import {Download as DownloadIcon, Visibility as ViewIcon} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {useNavigate} from 'react-router-dom';
import LoadingButton from "../Button/LoadingButton.jsx";
import {useState} from "react";
import {useUserId, useUserRole, useUserType} from "../../hooks/useUserData.js";
import {apiPost} from "../../api/apiManager.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;
function NewProductRequestTable({ products, page, totalPages, setPage, searchTerm, setSearchTerm }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const userRole = useUserRole();
  const userType = useUserType();
  const userId = useUserId();
  const [isLoading, setIsLoading] = useState(false)

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleViewClick = (productId) => {
    navigate(`/products/vendor-product-details/${productId}`);
  };

  const truncateName = (name, maxLength) => {
    if (name.length > maxLength) {
      return name.substring(0, maxLength) + '...';
    }
    return name;
  };

  const handleExport = async () => {
    console.log("search item", searchTerm);
    try {
      // Here we tell API we want a blob back
      setIsLoading(true);
      const response = await apiPost({
        path: "/products/export",
        requestBody: {
          name: searchTerm || "",
          is_approved: "PENDING",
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


  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        {/* Search Field */}
        <Grid item xs={6}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />
        </Grid>
        {/* Export Button */}

        <Grid item xs={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <LoadingButton
              variant="outlined"
              isLoading={isLoading}
              text={"Export"}
              prefixIcon={DownloadIcon}
              onClick={handleExport}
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
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Shop Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Unit Price</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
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
                      {product.product_type?.name ?? 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {product?.shop?.name ?? 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                    {formatProductPrice(product)}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      <Chip label={product.is_approved} color="warning" size="small" />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }} onClick={() => handleViewClick(product.id)}>
                        <ViewIcon />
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

NewProductRequestTable.propTypes = {
  products: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
};

NewProductRequestTable.defaultProps = {
  products: [],
};

export default NewProductRequestTable;
