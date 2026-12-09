import { useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Button,
  Chip,
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  StorefrontOutlined,
  LocalShippingOutlined,
  ContentCopyOutlined,
  CheckCircleOutlined,
} from '@mui/icons-material';

import PropTypes from 'prop-types';

function OrderOverview({ orderData ,invoice_data}) {
  const currency = orderData.currency || 'LKR';
  const theme = useTheme();
  const [copiedTracking, setCopiedTracking] = useState(false);

  const handleCopyTracking = (id) => {
    if (!id) return;
    navigator.clipboard?.writeText(id);
    setCopiedTracking(true);
    setTimeout(() => setCopiedTracking(false), 2000);
  };

  const formatPaymentMethod = (method) => {
    if (!method) return 'N/A';
    return method
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Function to truncate the item name
  const truncateName = (name, maxLength) => {
    if (name.length > maxLength) {
      return name.substring(0, maxLength) + '...';
    }
    return name;
  };

  const handlePrintReceipt = () => {
    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    let productRows = "";
    console.log("Order Data for Receipt:", orderData);
    console.log("Invoice Data for Receipt:", invoice_data);
    productRows = orderData.items
        .map(
            (item, index) => `
      <tr>
        <td style="text-align: center;">${index + 1}</td>
        <td style="text-align: left;">${item.name}</td>
        <td style="text-align: center;">${item.quantity}</td>
        <td style="text-align: center;">${
                item?.variation == "N/A" ? "-" : item?.variation
            }</td>
        <td style="text-align: center;">${currency} ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: center;">${currency} ${item.discount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: center;">${currency} ${item.tax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: center;">${currency} ${(
                item.price +
                item.tax -
                item.discount
            ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>
    `
        )
        .join("");

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order Receipt - ${orderData?.id}</title>
        <meta charset="UTF-8">
        <style>
          @media print {
            body { 
              margin: 0; 
              font-family: Arial, sans-serif;
              font-size: 12px;
              line-height: 1.4;
            }
            .receipt-container { 
              border: none; 
              box-shadow: none; 
              padding: 20px;
              max-width: none;
            }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #fff;
            color: #333;
          }
          .receipt-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border: 1px solid #ddd;
          }
          .receipt-header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .receipt-header h1 {
            margin: 0;
            color: #333;
            font-size: 28px;
          }
          .receipt-header p {
            margin: 5px 0;
            color: #666;
          }
          .order-info {
            margin-bottom: 30px;
          }
          .order-info h3 {
            margin-bottom: 10px;
            color: #333;
            border-bottom: 1px solid #eee;
            padding-bottom: 5px;
          }
          .order-info p {
            margin: 5px 0;
            line-height: 1.4;
          }
          .products-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .products-table th {
            background-color: #f8f9fa;
            padding: 12px 8px;
            text-align: left;
            border-bottom: 2px solid #dee2e6;
            font-weight: bold;
          }
          .products-table td {
            padding: 8px;
            border-bottom: 1px solid #eee;
          }
          .total-section {
            border-top: 2px solid #333;
            padding-top: 20px;
            text-align: right;
          }
          .total-section table {
            width: 300px;
            margin-left: auto;
          }
          .total-section td {
            padding: 5px 0;
          }
          .total-section .final-total {
            font-weight: bold;
            font-size: 18px;
            border-top: 1px solid #333;
            padding-top: 10px;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #666;
          }
          .print-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
          }
          .print-controls button {
            margin: 0 5px;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
          }
          .btn-primary {
            background-color: #1976d2;
            color: white;
          }
          .btn-secondary {
            background-color: #666;
            color: white;
          }
          .btn-primary:hover {
            background-color: #1565c0;
          }
          .btn-secondary:hover {
            background-color: #555;
          }
        </style>
      </head>
      <body>
        <div class="print-controls no-print">
          <button class="btn-primary" onclick="window.print()">Save as PDF</button>
          <button class="btn-secondary" onclick="window.close()">Close</button>
        </div>

        <div class="receipt-container">
          <div class="receipt-header">
            <h1>ORDER RECEIPT</h1>
            <p>Date: ${currentDate}</p>
          </div>

          <div class="order-info">
            <h3>Order Information</h3>
            <p><strong>Order Number:</strong> ${orderData?.id}</p>
            <p><strong>Order Date:</strong> ${orderData?.date} ${
        orderData?.time
    }</p>
            <p><strong>Payment Method:</strong> ${
        orderData?.paymentMethod || "N/A"
    }</p>
            <p><strong>Payment Status:</strong> ${
        orderData?.paymentStatus || "N/A"
    }</p>
          </div>

          <h3>Order Items Details</h3>
          <table class="products-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Name</th>
                <th style="text-align: center;">Quantity</th>
                <th style="text-align: center;">Variation</th>
                <th style="text-align: center;">Unit Price</th>
                <th style="text-align: center;">Discount</th>
                <th style="text-align: center;">Tax</th>
                <th style="text-align: center;">Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${productRows}
            </tbody>
          </table>
          <div class="total-section">
            <table>
              <tr>
                <td>Total Item Price :</td>
                <td style="text-align: right;">${currency} ${
        invoice_data.items[0].value.toLocaleString() || 0
    }</td>
              </tr>
              <tr>
                <td>Total Discount :</td>
                <td style="text-align: right;">${currency} ${
        invoice_data.items[1].value.toLocaleString() || 0
    }</td>
              </tr>
              <tr>
                <td>Sub Total :</td>
                <td style="text-align: right;">${currency} ${
        invoice_data.items[2].value.toLocaleString() || 0
    }</td>
              </tr>
              <tr>
                <td>Coupon Discount:</td>
                <td style="text-align: right;">${currency} ${
        invoice_data.items[3].value.toLocaleString() || 0
    }</td>
              </tr>
               <tr>
                <td>Vat/Tax:</td>
                <td style="text-align: right;">${currency} ${
        invoice_data.items[4].value.toLocaleString() || 0
    }</td>
              </tr>
               <tr>
                <td>Delivery Fee:</td>
                <td style="text-align: right;">${currency} ${
        invoice_data.items[5].value.toLocaleString() || 0
    }</td>
              </tr>
              <tr class="final-total">
                <td><strong>Order Total:</strong></td>
                <td style="text-align: right;"><strong>${currency} ${
        invoice_data.total.toLocaleString() || 0
    }</strong></td>
              </tr>
            </table>
          </div>
          

          <div class="footer">
            <p>This is a computer-generated receipt.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Open in new window with print controls
    const printWindow = window.open(
        "",
        "_blank",
        "width=900,height=700,scrollbars=yes,resizable=yes"
    );
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.focus();
  };

  const statusConfig = {
    PENDING: { label: 'Pending', color: 'warning' },
    CONFIRMED: { label: 'Confirmed', color: 'success' },
    DELIVERED: { label: 'Delivered', color: 'success' },
    CANCELED: { label: 'Canceled', color: 'warning' },
    CONFIRMED: {label:'Confirmed', color:'info'},
    PROCESSING: { label: 'Processing', color: 'secondary' },
    DISPATCHED: { label: 'Dispatched', color: 'error' },
    COMPLETED: { label: 'Completed', color: 'success' },
    RETURNED: { label: 'Returned', color: 'warning' },
    FAILED_TO_DELIVER: { label: 'Failed To Deliver', color: 'error' },
  };
  
  const getStatusConfig = (status) => {
    return statusConfig[status] || { label: status, color: 'default' }; // Default for unknown statuses
  };

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
        <Box sx={{ alignItems: 'center' }}>
          <Typography variant="h6" color={theme.palette.text.primary} sx={{ lineHeight: '28px' }}>
            Order ID #{orderData.id}
          </Typography>
          <Typography variant="body2" color={theme.palette.text.secondary} sx={{ lineHeight: '25px', marginBottom: 0 }}>
            {orderData.date}, {orderData.time}
          </Typography>
        </Box>
        <Button variant="contained" color="primary" sx={{ height: '40px' }} onClick={handlePrintReceipt}>
          Print Invoice
        </Button>
      </Box>

      {/* Status and Payment Info */}
      <Box sx={{ marginBottom: 2.2, width: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.7, // Space between rows
          }}
        >
          {/* Status Row */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ width: '150px', textAlign: 'left' }}
            >
              <strong>Status</strong>
            </Typography>
            <Typography
              variant="body2"
              sx={{ width: '10px', textAlign: 'center', marginLeft: 1 }}
              color="text.secondary"
            >
              :
            </Typography>
            <Chip
              label={getStatusConfig(orderData.status).label} // Get the human-readable label
              color={getStatusConfig(orderData.status).color} // Get the color
              sx={{ fontWeight: 'bold', marginLeft: 1 }}
            />
          </Box>

          {/* Shipping Method Row */}
          {orderData.shippingMethod && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ width: '150px', textAlign: 'left' }}
              >
                <strong>Shipping Method</strong>
              </Typography>
              <Typography
                variant="body2"
                sx={{ width: '10px', textAlign: 'center', marginLeft: 1 }}
                color="text.secondary"
              >
                :
              </Typography>
              <Chip
                size="small"
                icon={
                  orderData.shippingMethod === 'PICK_UP' ? (
                    <StorefrontOutlined fontSize="small" />
                  ) : (
                    <LocalShippingOutlined fontSize="small" />
                  )
                }
                label={orderData.shippingMethod === 'PICK_UP' ? 'Store Pick Up' : 'Standard Delivery'}
                color={orderData.shippingMethod === 'PICK_UP' ? 'info' : 'default'}
                sx={{ fontWeight: 600, marginLeft: 1 }}
              />
            </Box>
          )}

          {/* Tracking ID Row */}
          {orderData.trackingId && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ width: '150px', textAlign: 'left' }}
              >
                <strong>Tracking ID</strong>
              </Typography>
              <Typography
                variant="body2"
                sx={{ width: '10px', textAlign: 'center', marginLeft: 1 }}
                color="text.secondary"
              >
                :
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginLeft: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    backgroundColor: theme.palette.action.hover,
                    px: 1,
                    py: 0.2,
                    borderRadius: 1,
                  }}
                >
                  {orderData.trackingId}
                </Typography>
                <Tooltip title={copiedTracking ? 'Copied!' : 'Copy Tracking ID'}>
                  <IconButton
                    size="small"
                    onClick={() => handleCopyTracking(orderData.trackingId)}
                    color={copiedTracking ? 'success' : 'default'}
                  >
                    {copiedTracking ? (
                      <CheckCircleOutlined fontSize="small" />
                    ) : (
                      <ContentCopyOutlined fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          )}

          {/* Delivery Provider / Waybill Row */}
          {(orderData.deliveryProvider || orderData.waybill) && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ width: '150px', textAlign: 'left' }}
              >
                <strong>Delivery Info</strong>
              </Typography>
              <Typography
                variant="body2"
                sx={{ width: '10px', textAlign: 'center', marginLeft: 1 }}
                color="text.secondary"
              >
                :
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ marginLeft: 1, fontWeight: 500 }}
              >
                {[orderData.deliveryProvider, orderData.waybill ? `Waybill: ${orderData.waybill}` : null]
                  .filter(Boolean)
                  .join(' | ')}
              </Typography>
            </Box>
          )}

          {/* Payment Method Row */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ width: '150px', textAlign: 'left' }} // Consistent width for labels
            >
              <strong>Payment Method</strong>
            </Typography>
            <Typography
              variant="body2"
              sx={{ width: '10px', textAlign: 'center', marginLeft: 1 }}
              color="text.secondary"
            >
              :
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ marginLeft: 1, fontWeight: 500 }}
            >
              {formatPaymentMethod(orderData.paymentMethod)}
            </Typography>
          </Box>

          {/* Payment Status Row */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ width: '150px', textAlign: 'left' }} // Consistent width for labels
            >
              <strong>Payment Status</strong>
            </Typography>
            <Typography
              variant="body2"
              sx={{ width: '10px', textAlign: 'center', marginLeft: 1 }}
              color="text.secondary"
            >
              :
            </Typography>
            <Chip
              label={
                orderData.paymentStatus === 'PENDING'
                  ? 'Unpaid'
                  : orderData.paymentStatus === 'UNPAID'
                  ? 'Unpaid'
                  : orderData.paymentStatus === 'PAID'
                  ? 'Paid'
                  : orderData.paymentStatus
              }
              color={orderData.paymentStatus === 'PAID' ? 'success' : 'error'}
              sx={{ fontWeight: 'bold', marginLeft: 1 }}
            />
          </Box>
        </Box>
      </Box>

      {/* Table Section */}
      <TableContainer sx={{ overflowX: 'auto', borderRadius: 1 }}>
        <Table>
          <TableHead>
            <TableRow style={{ backgroundColor: '#f4f4f4' }}>
              <TableCell sx={{ fontSize: theme.typography.body2.fontSize, fontWeight: 'bold', width: '6%' }}>SL</TableCell>
              <TableCell sx={{ fontSize: theme.typography.body2.fontSize, fontWeight: 'bold', width: '33%' }}>Item Details</TableCell>
              <TableCell sx={{ fontSize: theme.typography.body2.fontSize, fontWeight: 'bold', width: '15%' }}>Item Price</TableCell>
              <TableCell sx={{ fontSize: theme.typography.body2.fontSize, fontWeight: 'bold', width: '15%' }}>Tax</TableCell>
              <TableCell sx={{ fontSize: theme.typography.body2.fontSize, fontWeight: 'bold', width: '16%' }}>Item Discount</TableCell>
              <TableCell sx={{ fontSize: theme.typography.body2.fontSize, fontWeight: 'bold', width: '15%' }}>Total Price</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orderData.items.map((item, index) => (
              <TableRow key={index}>
                <TableCell>{String(index + 1).padStart(2, '0')}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box
                      sx={{
                        width: 62,
                        height: 62,
                        borderRadius: 2,
                        overflow: 'hidden',
                        marginRight: 2,
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="body1">{truncateName(item.name, 20)}</Typography>
                      <Typography variant="caption" color={theme.palette.text.secondary} display="block">
                        Qty: {item.quantity}
                      </Typography>
                      <Typography variant="caption" color={theme.palette.text.secondary} display="block">
                        Variation: {item.variation}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{currency} {item.price.toLocaleString()}</TableCell>
                <TableCell>{currency} {item.tax.toLocaleString()}</TableCell>
                <TableCell>{currency} {item.discount.toLocaleString()}</TableCell>
                <TableCell>
                  Rs{' '}
                  {(
                    item.price +
                    item.tax - 
                    item.discount
                  ).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

OrderOverview.propTypes = {
  orderData: PropTypes.shape({
    currency: PropTypes.string,
    id: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    time: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    paymentMethod: PropTypes.string,
    paymentStatus: PropTypes.string.isRequired,
    shippingMethod: PropTypes.string,
    trackingId: PropTypes.string,
    deliveryProvider: PropTypes.string,
    waybill: PropTypes.string,
    items: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string.isRequired,
        image: PropTypes.string.isRequired,
        quantity: PropTypes.number.isRequired,
        price: PropTypes.number.isRequired,
        tax: PropTypes.number.isRequired,
        discount: PropTypes.number.isRequired,
      })
    ).isRequired,
  }).isRequired,
  invoice_data: PropTypes.object.isRequired,
};

export default OrderOverview;
