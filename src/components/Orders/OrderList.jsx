import PropTypes from 'prop-types';
import { useState } from 'react';
import { Box, Typography, Grid, Button, useTheme, Chip, CircularProgress, Pagination, Select, MenuItem } from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import OrderService from "../../service/OrderService.js";
import {useUserId, useUserRole, useUserType, useVendorId} from "../../hooks/useUserData.js";

function OrderList({ orders, loading, page, setPage, totalPages, limit, setLimit, searchTerm, onSearchChange, status = '', filterData = {} }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const userRole = useUserRole();
  const userId = useUserId();
  const userType = useUserType();
  const vendorId = useVendorId();
  const [isExporting, setIsExporting] = useState(false);

  // Reusable styles for table cells
  const baseCellStyle = {
    padding: '10px',
    fontSize: theme.typography.body2.fontSize,
    textAlign: 'center',
  };

  const leftCellStyle = {
    ...baseCellStyle,
    textAlign:'left',
    paddingLeft: '25px',
  };

  const centerCellStyle = {
    ...baseCellStyle,
    textAlign: 'center',
  };

  // Header cell styles
  const headerCellStyle = {
    padding: '10px',
    fontWeight: 'bold',
    textAlign: 'left',
    fontSize: theme.typography.body2.fontSize,
  };

  const headerLeftCellStyle = {
    ...headerCellStyle,
    paddingLeft: '20px',
  };

  const handleSearchChange = (event) => {
    onSearchChange(event.target.value.trim());
  };

  const handleViewButtonClick = (orderId) => {
    navigate(`details/${orderId}`);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
       // Here we tell API we want a blob back
       const response = await OrderService.exportOrderDetails({
         searchTerm: searchTerm || "",
         user_id: filterData.user_id || "",
         vendor_id: filterData.vendor_id || vendorId || "",
         shop_id: userRole === "Admin" ? filterData.shop_id || "" : "",
         sub_admin_id: userType === "Sub Admin" ? userId : "",
         order_type: filterData.order_type || (userRole === "Admin" ? "" : "VENDOR"),
         status,
         date_from: filterData.date_from || "",
         date_to: filterData.date_to || "",
       });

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
      setIsExporting(false);
    }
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
      case 'CONFIRMED':
        color = theme.palette.info.dark;
        break;
      case 'PROCESSING':
        color = theme.palette.secondary.main;
        break;
      case 'DISPATCHED':
        color = theme.palette.error.dark;
        break;
      case 'DELIVERED':
        color = theme.palette.success.dark;
        break;
      case 'COMPLETED':
        color = theme.palette.success.light;
        break;
      case 'RETURNED':
        color = theme.palette.warning.main;
        break;
      case 'FAILED_TO_DELIVER':
        color = theme.palette.error.main;
        break;
      case 'CANCELED':
        color = theme.palette.warning.dark;
        break;
      default:
        color = 'default';
        break;
    }
  
    return (
      <Chip
        label={formatStatus(status)} // Apply formatting to the status text
        size="small"
        sx={{ textTransform: 'none', color: 'white', bgcolor: `${color}` }}
      />
    );
  };

  const getUserTypeChip = (userType) => {
    if (!userType) return null;

    const formatType = (type) =>
      String(type)
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    const isGuest = String(userType).toUpperCase().includes('GUEST');

    return (
      <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'center' }}>
        <Chip
          label={formatType(userType)}
          size="small"
          variant="outlined"
          color={isGuest ? 'warning' : 'primary'}
          sx={{
            fontSize: '11px',
            height: '20px',
            fontWeight: 500,
            textTransform: 'none',
          }}
        />
      </Box>
    );
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Header Section */}
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="body2">Rows per page:</Typography>
            <Select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              size="small"
              sx={{
                height: 36,
              }}
            >
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
              <MenuItem value={50}>50</MenuItem>
              <MenuItem value={100}>100</MenuItem>
            </Select>
          </Box>
        </Grid>

        <Grid item sx={{ display: 'flex', alignItems: 'center' }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
          <Button
            variant="outlined"
            onClick={handleExport}
            disabled={isExporting}
            sx={{
              marginLeft: 2,
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: '130px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
              '&:focus': { outline: 'none' }
            }}
          >
            {isExporting ? (
              <CircularProgress size={16} />
            ) : (
              <>
                <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5, color: 'inherit', '&:focus': { outline: 'none' } }} />
                Export
              </>
            )}
           </Button>
        </Grid>
      </Grid>

      {/* Table Section */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={headerLeftCellStyle}>SL</th>
                <th style={headerCellStyle}>Order ID</th>
                <th style={headerCellStyle}>Way Bill</th>
                <th style={headerCellStyle}>Delivery Provider</th>
                <th style={headerCellStyle}>Order Date</th>
                <th style={headerCellStyle}>Customer Info</th>
                <th style={headerCellStyle}>Shipping Details</th>
                <th style={headerCellStyle}>Total Amount</th>
                <th style={headerCellStyle}>Order Status</th>
                <th style={headerCellStyle}>Action</th>
              </tr>
            </thead>

            {/* Data Body */}
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <CircularProgress />
                  </td>
                </tr>
              ) : (
                orders.length > 0 ? orders.map((order, index) => (
                  <tr key={order.id}>
                    <td style={leftCellStyle}>{index + 1}</td>
                    <td style={leftCellStyle}>{order.orderId}</td>
                    <td style={baseCellStyle}>{order?.waybill_number || '-'}</td>
                    <td style={baseCellStyle}>{order?.delivery_provider || '-'}</td>
                    <td style={baseCellStyle}>{order.orderDate}</td>
                    <td style={baseCellStyle}>
                      {order.customerInfo?.name || 'Unknown'} <br />
                      {order.customerInfo?.phone && order.customerInfo.phone.length > 4 
                        ? order.customerInfo.phone.slice(0, 2) + '*'.repeat(order.customerInfo.phone.length - 4) + order.customerInfo.phone.slice(-2)
                        : (order.customerInfo?.phone || '-')}
                      {getUserTypeChip(
                        order.customerInfo?.checkout_type ||
                        order.customerInfo?.userType ||
                        order.checkout_type
                      )}
                    </td>
                    <td style={baseCellStyle}>
                      <span style={{ color: order.shippingInfo.name === 'Pick Up' ? theme.palette.warning.main : 'inherit' }}>
                        {order.shippingInfo.name}
                      </span>
                      <br />
                      {order.shippingInfo.phone.length > 4 
                        ? order.shippingInfo.phone.slice(0, 2) + '*'.repeat(order.shippingInfo.phone.length - 4) + order.shippingInfo.phone.slice(-2)
                        : order.shippingInfo.phone}
                    </td>
                    <td style={baseCellStyle}>{order.totalAmount}</td>
                    <td style={baseCellStyle}>{getStatusChip(order.orderStatus)}</td>
                    <td style={centerCellStyle}>
                      <Button
                        sx={{
                          '&:focus': { outline: 'none' },
                          fontWeight: theme.typography.button.fontWeight,
                          fontSize: theme.typography.button.fontSize,
                        }}
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => handleViewButtonClick(order.id)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                      <img src={NoData} alt="No data" style={{ width: '150px' }} />
                      <Typography>No Orders Found</Typography>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </Box>

        {/* Pagination */}
        <Pagination
          count={totalPages}
          page={page}
          color="primary"
          onChange={(_, newPage) => setPage(newPage)}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            paddingTop: 2,
          }}
        />
      </Box>
    </Box>
  );
}

OrderList.propTypes = {
  orders: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  status: PropTypes.string,
  filterData: PropTypes.object,
  limit: PropTypes.number.isRequired,
  setLimit: PropTypes.func.isRequired,
  searchTerm: PropTypes.string,
  onSearchChange: PropTypes.func,
};

export default OrderList;

