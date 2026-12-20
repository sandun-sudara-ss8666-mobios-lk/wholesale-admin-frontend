import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, Chip, TablePagination } from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import NoData from '../../assets/images/nodata.png';

function CustomerLoyaltyPointTransactions({ transactions }) {

  const theme = useTheme();

    const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  
  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };
  
  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to the first page
  };

  // Helper function to get status chips
  const getStatusChip = (type) => {
    let color;
    switch (type) {
      case 'Credit':
        color = 'success';
        break;
      case 'Debit':
        color = 'error';
        break;
      default:
        color = 'default';
        break;
    }
    return (
      <Chip label={type} color={color} size="small" sx={{ textTransform: 'capitalize' }} />
    );
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Transaction
          </Typography>
        </Grid>

        <Grid item xs={12} sm="auto" sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            variant="outlined"
            sx={{
              marginLeft: { xs: 0, sm: 2 },
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '130px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
              '&:focus': { outline: 'none' }
            }}
          >
            <DownloadIcon
              sx={{
                fontSize: '16px',
                marginRight: 0.5,
                color: 'inherit',
                '&:focus': { outline: 'none' }
              }}
            />
            Export
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Transaction ID</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Credit</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Debit</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Balance</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Transaction Type</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Reference</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Created At</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                transactions.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((transaction, index) => (
                  <tr key={transaction.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>                
                  <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                  {page * rowsPerPage + index + 1}
                     </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.transactionId}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.customer}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.credit}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.debit}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.balance}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, display: 'flex', justifyContent: 'center' }}>
                      {getStatusChip(transaction.transactionType)}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.reference}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{transaction.createdAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
            <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={transactions.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        sx={{ '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', px: { xs: 0, sm: 2 } } }}
      />
      </Box>
    </Box>
  );
}

CustomerLoyaltyPointTransactions.propTypes = {
  transactions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      transactionId: PropTypes.string.isRequired,
      customer: PropTypes.string.isRequired,
      credit: PropTypes.string,
      debit: PropTypes.string,
      balance: PropTypes.string.isRequired,
      transactionType: PropTypes.string.isRequired,
      reference: PropTypes.string,
      createdAt: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default CustomerLoyaltyPointTransactions;
