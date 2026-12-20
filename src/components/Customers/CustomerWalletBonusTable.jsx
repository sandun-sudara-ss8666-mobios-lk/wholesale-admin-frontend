import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, useTheme, Switch, TablePagination, IconButton } from '@mui/material';
import { Download as DownloadIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
//import { Download as DownloadIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';


function CustomerBonusWalletTable({ customerBonusWallet }) {
  const theme = useTheme();
  const navigate = useNavigate(); // Hook to handle navigation
  const [searchTerm, setSearchTerm] = React.useState('');

  const [page, setPage] = React.useState(0);
const [rowsPerPage, setRowsPerPage] = React.useState(5);

const handlePageChange = (event, newPage) => {
  setPage(newPage);
};

const handleRowsPerPageChange = (event) => {
  setRowsPerPage(parseInt(event.target.value, 10));
  setPage(0); // Reset to the first page
};

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  // Export function (You can replace this with actual export logic)
  const handleExport = () => {
    console.log('Exporting Customer Data...');
  };

  // Handle the "View" button click and navigate to the page with the SL
  const handleViewClick = (sl) => {
    navigate(`/somewhere/somewhere/${sl}`); // Pass SL as part of the URL
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>

      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm={7} sx={{ display: 'flex' }}>
        <Typography variant="h6" color="textPrimary" justifyContent={"flex-start"}>
          Wallet Bonus Table
        </Typography>
         </Grid>        
        {/* Search Field and Export Button */}
        <Grid item xs={12} sm="auto" sx={{ display: 'flex', alignItems: 'end' }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
  <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
    <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse' }}>
      <thead style={{ backgroundColor: '#f4f4f4' }}>
        <tr>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Bonus Title</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Bonus Info</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Bonus Amount</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Started</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Expired On</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
        </tr>
      </thead>
      <tbody>
        {customerBonusWallet.length === 0 ? (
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
          customerBonusWallet
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((customer, index) => (
              <tr key={customer.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                  {page * rowsPerPage + index + 1}
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{customer.bonus_Title}</td>
                <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{customer.bonus_Info}</td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{customer.bonus_Amount}</td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{customer.Started}</td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{customer.Expired_On}</td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                  <Switch
                    checked={customer.Status === 'Active'}
                    onChange={() => handleStatusToggle(customer.id)}
                    color="primary"
                  />
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0' }}>
                      <IconButton color="primary" onClick={() => handleOpenModal(brand)} sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                        <EditIcon />
                        {/*This is the edit button */}
                      </IconButton>
                      <IconButton  color="error" onClick={() => deleteBrand(brand.id)} sx={{ marginRight: 1, '&:focus': { outline: 'none'}}}>
                        {/*This is the delete button */}
                        <DeleteIcon />
                      </IconButton>
                    </td>
              </tr>
            ))
        )}
      </tbody>
    </table>
  </Box>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]} // use << this or a static like {5}
        component="div"
        count={customerBonusWallet.length}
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

CustomerBonusWalletTable.propTypes = {
  customerBonusWallet: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      bonus_Title: PropTypes.string.isRequired,
      bonus_Info: PropTypes.string.isRequired,
      bonus_Amount: PropTypes.number.isRequired,
      Started: PropTypes.string.isRequired,
      Expired_On: PropTypes.string.isRequired,
      Status: PropTypes.string.isRequired,
      Action: PropTypes.string.isRequired,
      
      
    })
  ).isRequired,
};


export default CustomerBonusWalletTable;
