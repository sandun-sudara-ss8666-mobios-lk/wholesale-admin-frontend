import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Grid, useTheme, CircularProgress, Pagination, Button, Chip } from '@mui/material';
import NoData from '../../assets/images/nodata.png';
import MDropDown from '../MarketDropDown/MDropDown'; 

function VendorBundlesTable({
  packages = [],
  loading = true,
  totalPages = 1,
  page = 1,
  onPageChange,
  control, 
  paymentStatus, 
  onPaymentStatusChange 
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  const handleViewButtonClick = (id) => {
    navigate(`details/${id}`);
  };

  function convertUTCToSriLankanTime(utcDateString) {
  if (!utcDateString) return '';

  const date = new Date(utcDateString);
  
  // Format with Sri Lankan time zone
  return date.toLocaleString('en-LK', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',    // Use '2-digit' if you want MM instead
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false      // Set to true if you want AM/PM format
  });
}

  const getStatusChip = (status) => {
    const formatStatus = (status) => {
      switch (status) {
        case 'SUCCESS':
          return 'Approved';
        case 'FAILED':
          return 'Rejected';
        default:
          return status
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
      }
    };
  
    let color;
    switch (status) {
      case 'PENDING':
        color = theme.palette.warning.main;
        break;
      case 'SUCCESS':
        color = theme.palette.success.main;
        break;
      case 'FAILED':
        color = theme.palette.error.main;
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
  

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  if (loading || !Array.isArray(packages)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }


  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Vendor Bundles List
          </Typography>
        </Grid>
        <Grid item xs={12} sm="auto">
          <MDropDown
            control={control}
            name="subscriptionFilter"
            options={[
              { value: '', label: 'All' },
              { value: 'SUCCESS', label: 'Approved' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'FAILED', label: 'Rejected' },
            ]}
            placeholder="Filter by status"
            fullWidth={false} 
            onChange={onPaymentStatusChange} 
            value={paymentStatus} 
          />
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 850, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Store Name</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Vendor Name</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Bundle Plan</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Date</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Price</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Payment Method</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '12px 15px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {packages.length === 0 ? (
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
                packages.map((pkg, index) => (
                  <tr key={pkg.id}>
                    <td style={{ padding: '12px 15px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{(page - 1) * 10 + index + 1}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>{pkg.vendor?.shop?.name}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>{pkg.vendor?.f_name} {pkg.vendor?.l_name}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>{pkg.bundle?.bundle_package_name}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>{convertUTCToSriLankanTime(pkg.bundle?.created_datetime)}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{formatPrice(pkg.amount)}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{pkg?.payment_method}</td>
                    <td style={{ padding: '12px 15px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{getStatusChip(pkg.payment_status)}</td>
                    <td style={{ padding: '10px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                      <Button
                        sx={{
                          '&:focus': { outline: 'none' },
                          fontWeight: theme.typography.button.fontWeight,
                          fontSize: theme.typography.button.fontSize,
                        }}
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => handleViewButtonClick(pkg.id)}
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
      {packages.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => onPageChange(newPage)}
          color="primary"
          size="large"
          sx={{
            marginTop: 2,
            display: 'flex',
            justifyContent: 'center',
            '&:focus': { outline: 'none' },
            '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' },
          }}
        />
      )}
    </Box>
  );
}

VendorBundlesTable.propTypes = {
  packages: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  totalPages: PropTypes.number.isRequired,
  page: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  control: PropTypes.object.isRequired, 
  paymentStatus: PropTypes.string.isRequired,
  onPaymentStatusChange: PropTypes.func.isRequired, 
};

export default VendorBundlesTable;
