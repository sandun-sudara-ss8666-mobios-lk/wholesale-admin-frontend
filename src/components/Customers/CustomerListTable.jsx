import PropTypes from 'prop-types';
import { Box, Button, CircularProgress, Grid, Pagination, Typography, useTheme } from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import { useUserId, useUserRole, useUserType } from "../../hooks/useUserData.js";
import { apiPost } from "../../api/apiManager.js";

// Utility function to mask email and phone number
const maskEmail = (email) => {
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return email || 'N/A';
  }
  const [local, domain] = email.split('@');
  if (!local) return `@${domain}`;
  if (local.length <= 1) return `${local}@${domain}`;
  return `${local.charAt(0)}${'*'.repeat(local.length - 1)}@${domain}`;
};

const maskPhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') {
    return phone || 'N/A';
  }
  const visibleDigits = 2;
  if (phone.length <= visibleDigits * 2) {
    return phone;
  }
  const maskedPart = phone.slice(visibleDigits, -visibleDigits).replace(/\d/g, '*');
  return `${phone.slice(0, visibleDigits)}${maskedPart}${phone.slice(-visibleDigits)}`;
};

function CustomerListTable({ customersList = [], searchTerm, setSearchTerm, page, totalPages, setPage, loading = false }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const userRole = useUserRole();
  const userType = useUserType();
  const userId = useUserId();

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleExport = async () => {
    console.log("search item", searchTerm);
    console.log("Exporting Customer Data...");
    try {

      // Here we tell API we want a blob back
      const response = await apiPost({
        path: "/user/export",
        requestBody: {
          name: searchTerm || "",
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
    }
  };

  // Handle the "View" button click and navigate to the CustomerDetailView page with the SL
  const handleViewClick = (sl) => {
    navigate(`/customers/customer-list/customer-detail-view/${sl}`); // Pass SL as part of the URL
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="flex-end" sx={{ marginBottom: 2 }}>
        {/* Search Field and Export Button */}
        <Grid
          item
          xs={12}
          sm="auto"
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />

          {/* Export Button */}
          <Button
            variant="outlined"
            sx={{
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '130px' },
              flexShrink: 0,
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleExport}
          >
            <DownloadIcon
              sx={{
                fontSize: '16px',
                marginRight: 0.5,
                color: 'inherit',
              }}
            />
            Export
          </Button>
        </Grid>
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '680px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Contact Email</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Mobile Number</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer Type</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <CircularProgress />
                  </td>
                </tr>
              ) : customersList.length === 0 ? (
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
                customersList.map((customer, index) => (
                  <tr key={customer.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{index + 1}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{customer.name || 'N/A'}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{maskEmail(customer.email)}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{maskPhoneNumber(customer.phone)}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}> {customer.user_type === "NON_CORPORATE" || customer.user_type === "CORPORATE" ? "Registered" : "Guest"}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}> {customer.status == 'ACTIVE' ? 'Active' : 'Inactive'}</td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        sx={{ textTransform: 'none' }}
                        onClick={() => handleViewClick(customer.id)} // Navigate with the customer's SL
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>
      {/* Pagination Section */}
      {!loading && customersList.length > 0 && (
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

CustomerListTable.propTypes = {
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  customersList: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      email: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default CustomerListTable;
