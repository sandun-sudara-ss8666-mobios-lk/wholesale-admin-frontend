import { Box, Button, useTheme, Typography, Table, TableHead, TableRow, TableCell, TableBody, alpha, CircularProgress } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import NoData from '../../../assets/images/nodata.png';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

function OrderInfo({ Orders, currentPage, totalPages, onPageChange, loading, orderCounts }) {
  const theme = useTheme();
  const navigate = useNavigate();

  const statusItems = [
    { label: 'Pending', count: orderCounts.pendingCount },
    { label: 'Delivered', count: orderCounts.deliveredCount },
    { label: 'All', count: orderCounts.totalOrderCount },
  ];

  const handleViewClick = (order) => {
    navigate(`/orders/all/details/${order.id}`);
  };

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
          Order Info
        </Typography>
        <Box sx={{ flex: 1 }} />
        {/*<Button*/}
        {/*  variant="outlined"*/}
        {/*  sx={{*/}
        {/*    marginLeft: 2,*/}
        {/*    paddingRight: 2,*/}
        {/*    display: 'flex',*/}
        {/*    height: '36px',*/}
        {/*    alignItems: 'center',*/}
        {/*    justifyContent: 'center',*/}
        {/*    width: '150px',*/}
        {/*    fontWeight: theme.typography.button.fontWeight,*/}
        {/*    fontSize: theme.typography.button.fontSize,*/}
        {/*  }}*/}
        {/*>*/}
        {/*  <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />*/}
        {/*  Export*/}
        {/*</Button>*/}
      </Box>

      {/* Status Items */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          marginTop: 2,
          width: '100%',
          gap: 2,
        }}
      >
        {statusItems.map((item, index) => (
          <Box
            key={index}
            sx={{
              height: 'fit-content',
              color: theme.palette.primary.main,
              bgcolor: alpha(theme.palette.primary.main, 0.2),
              display: 'flex',
              padding: 2,
              borderRadius: 1,
              width: '100%',
            }}
          >
            <Typography sx={{ fontSize: theme.typography.h6.fontSize, fontWeight: 600 }}>
              {item.label}
            </Typography>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ fontSize: theme.typography.h6.fontSize, fontWeight: 600 }}>
              {item.count}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
            <Table sx={{ width: '100%', borderCollapse: 'collapse' }}>
              <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
                <TableRow>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Order ID</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Date</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Payment Status</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Total</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Orders Status</TableCell>
                  <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Orders.length === 0 ? (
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
                  Orders.map((order, index) => (
                    <TableRow key={order.id}>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        {index + 1}
                      </TableCell>
                      <TableCell
                        sx={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f0f0f0',
                          fontSize: theme.typography.body2.fontSize,
                          textAlign: 'center',
                        }}
                      >
                        <span>{order.id}</span>
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        {order.date}
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                        {order.customerName}
                      </TableCell>
                      <TableCell
                        sx={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f0f0f0',
                          fontSize: theme.typography.body2.fontSize,
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        {order.paymentStatus === 'PAID' ? (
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
                            Paid
                          </Typography>
                        ) : order.paymentStatus === 'Unpaid' ? (
                          <Typography
                            sx={{
                              paddingY: 0.3,
                              paddingX: 1.5,
                              width: 'fit-content',
                              borderRadius: 1,
                              backgroundColor: alpha(theme.palette.error.main, 1),
                              color: theme.palette.background.paper,
                              fontSize: theme.typography.body2.fontSize,
                            }}
                          >
                            Unpaid
                          </Typography>
                        ) : (
                          <Typography
                            sx={{
                              paddingY: 0.3,
                              paddingX: 1.5,
                              width: 'fit-content',
                              borderRadius: 1,
                              backgroundColor: alpha(theme.palette.error.main, 1),
                              color: theme.palette.background.paper,
                              fontSize: theme.typography.body2.fontSize,
                            }}
                          >
                            Unpaid
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center', }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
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
                            {order.total}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                          {order.orderStatus === "PENDING" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.warning.light, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Pending
                            </Typography>
                          ) : order.orderStatus === "PACKAGING" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.secondary.main, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Packaging
                            </Typography>
                          ) : order.orderStatus === "OUT_OF_DELIVERY" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.error.dark, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Out Of Delivery
                            </Typography>
                          ) : order.orderStatus === "DELIVERED" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.success.dark, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Delivered
                            </Typography>
                          ) : order.orderStatus === "COMPLETED" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.success.light, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Completed
                            </Typography>
                          ) : order.orderStatus === "RETURNED" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.warning.main, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Returned
                            </Typography>
                          ) : order.orderStatus === "FAILED_TO_DELIVER" ? (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.error.main, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Failed To Deliver
                            </Typography>
                          ) : (
                            <Typography
                              sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.warning.dark, 1),
                                color: theme.palette.background.paper,
                                fontSize: theme.typography.body2.fontSize,
                              }}
                            >
                              Canceled
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                          <Button
                            onClick={() => handleViewClick(order)}
                            color="primary" variant='contained'
                            sx={{
                              backgroundColor: alpha(theme.palette.primary.main, .2),
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.primary.main, 1),
                                color: theme.palette.background.paper,
                              },
                              marginRight: 1, color: theme.palette.text.primary, '&:focus': { outline: 'none' } }}
                          >
                            View
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
        )}
      </Box>

      {/* Pagination Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'right', alignItems: 'center', marginTop: 2 }}>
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

OrderInfo.propTypes = {
  Orders: PropTypes.array.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  orderCounts: PropTypes.object.isRequired,
};

export default OrderInfo;