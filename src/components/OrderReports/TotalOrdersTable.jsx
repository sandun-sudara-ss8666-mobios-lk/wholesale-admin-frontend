import React from 'react';
import PropTypes from 'prop-types';
import { Box, Grid, useTheme, Typography, Button } from '@mui/material';
import MSearchField from '../MarketSearchField/MSearchField';
import { Download as DownloadIcon } from '@mui/icons-material';

function TotalOrdersTable({ data }) {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = React.useState('');

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

// Filter data based on order_id
const filteredData = data.filter((item) =>
  item.order_id.toLowerCase().includes(searchTerm.toLowerCase())
);


  // Export function (You can replace this with actual export logic)
  const handleExport = () => {
    console.log('Exporting employee Data...');
    console.log(data);
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={{ xs: 1.5, md: 0 }} alignItems="center" justifyContent="flex-start" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} md={7} sx={{ display: 'flex' }}>
          <Typography variant="h6" color="textPrimary">
          Total Orders
          </Typography>
        </Grid>
        {/* Search Field and Export Button */}
        <Grid container item xs={12} sm={8} md={3} sx={{ display: 'flex', justifyContent: { xs: 'stretch', md: 'flex-end' }, mt: { xs: 0, md: 1 } }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
        <Grid container display="flex" justifyContent={{ xs: 'stretch', sm: 'end' }} item xs={12} sm={4} md={2}>
          <Button
            variant="outlined"
            sx={{
              marginLeft: { xs: 0, md: 2 },
              marginTop: { xs: 0, md: 1 },
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '130px' },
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

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 860, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Order ID</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Total Amount</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Product Discount</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Coupon Discount</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Shipping Charge</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>VAT/TAX</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Commission</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Deliveryman incentive</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                filteredData.map((data, index) => (
                  <tr key={data.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{index + 1}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.order_id}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.total_amount}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.product_discount}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.coupon_discount}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.shipping_charge}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.vat_tax}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.commission}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.deliveryman_incentive}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', textAlign:'center', fontSize: theme.typography.body2.fontSize }}>{data.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>
    </Box>
  );
}

TotalOrdersTable.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      order_id: PropTypes.string.isRequired,
      total_amount: PropTypes.string.isRequired,
      product_discount: PropTypes.string.isRequired,
      coupon_discount: PropTypes.string.isRequired,
      shipping_charge: PropTypes.string.isRequired,
      vat_tax: PropTypes.string.isRequired,
      commission: PropTypes.string.isRequired,
      deliveryman_incentive: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      })
    ),
  };

export default TotalOrdersTable;