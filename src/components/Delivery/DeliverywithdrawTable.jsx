import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, Select, Chip,TablePagination,IconButton } from '@mui/material';
import { Download as DownloadIcon,Visibility as ViewIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
//import Select from '@mui/material/Select';

function DeliveryWithdrawTable({ withdrawList }) {
  const theme = useTheme();
  const navigate = useNavigate(); // Hook to handle navigation
  const [searchTerm, setSearchTerm] = React.useState('');
  const [age, setAge] = React.useState('');
        const [page, setPage] = React.useState(0); // Current page
    const [rowsPerPage, setRowsPerPage] = React.useState(5); // Rows per page
  
    // Handle pagination page change
    const handleChangePage = (event, newPage) => {
      setPage(newPage);
    };
  
    // Handle rows per page change
    const handleChangeRowsPerPage = (event) => {
      setRowsPerPage(parseInt(event.target.value, 10));
      setPage(0); // Reset to first page
    };
  
    // Paginate the data
    const paginatedData = withdrawList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  
   

  const handleChange = (event) => {
    setAge(event.target.value);
  };


  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  // Export function (You can replace this with actual export logic)
  const handleExport = () => {
    console.log('Exporting withdraw Data...');
  };

  // Handle the "View" button click and navigate to the CustomerDetailView page with the SL
  const handleViewClick = (sl) => {
    navigate(`/customers/withdraw-list/withdraw-detail-view/${sl}`); // Pass SL as part of the URL
  };

    // Helper function to get status chips
    const getStatusChip = (status) => {
      let color;
      switch(status) {
        case 'Approved':
          color = 'success';
          break;
        case 'Pending':
          color = 'warning';
          break;
        case 'Delivered':
          color = 'primary';
          break;
        case 'Rejected':
          color = 'error';
          break;
        default:
          color = 'default';
          break;
      }
      return (
        <Chip label={status} color={color} size="small" sx={{ textTransform: 'capitalize' }} />
      );
    };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
            <Typography variant="h6" color="textPrimary">
            Withdraw Request Table
            </Typography>
        </Grid>
        {/* Search Field and Export Button */}
        <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', justifyContent: { xs: 'stretch', md: 'end' } }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
        <Grid
          item
          xs={12}
          sm={6}
          md={3}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            flexWrap: { md: 'wrap', lg: 'nowrap' },
            justifyContent: { xs: 'stretch', sm: 'end' },
            alignItems: 'center',
            gap: 1.5,
          }}
        > 
            <FormControl sx={{ minWidth: { xs: '100%', sm: 120 }, width: { xs: '100%', sm: 'auto' } }}>
                <Select
                value={age}
                onChange={handleChange}
                displayEmpty
                inputProps={{ 'aria-label': 'Without label' }}
                sx={{
                    height: "36px", // Custom height
                    display: "flex",
                    alignItems: "center", // Vertically centers the text
                  }} 
                >
                <MenuItem value="">
                    <em>All</em>
                </MenuItem>
                <MenuItem value={10}>Approved</MenuItem>
                <MenuItem value={20}>Denied</MenuItem>
                <MenuItem value={30}>Pending</MenuItem>
                </Select>
            </FormControl>
              
            <Button
            variant="outlined"
            sx={{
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
          </Button></Grid>
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
  <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
    <table style={{ width: '100%', minWidth: '650px', borderCollapse: 'collapse' }}>
      <thead style={{ backgroundColor: '#f4f4f4' }}>
        <tr>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Amount</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Name</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Request Time</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
        </tr>
      </thead>
      <tbody>
        {withdrawList.length === 0 ? (
          <tr>
            <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
              <Box sx={{ textAlign: 'center' }}>
                <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                <Typography variant="body2" color="textSecondary">
                  No Data Found
                </Typography>
              </Box>
            </td>
          </tr>
        ) : (
          paginatedData.map((withdraw, index) => (
            <tr key={withdraw.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{page * rowsPerPage + index + 1}</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.Amount}</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.Name}</td>
              <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.RequestTime}</td>
              <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{getStatusChip(withdraw.Status)}</td>
              <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
                <IconButton onClick={() => handleViewClick(withdraw.id)} color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
                        <ViewIcon />
                        {/*This is the edit button */}
                      </IconButton>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </Box>
  <TablePagination
    rowsPerPageOptions={[5, 10, 25]}
    component="div"
    count={withdrawList.length}
    rowsPerPage={rowsPerPage}
    page={page}
    onPageChange={handleChangePage}
    onRowsPerPageChange={handleChangeRowsPerPage}
  />
</Box>

    </Box>
  );
}

DeliveryWithdrawTable.propTypes = {
  withdrawList: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      Amount: PropTypes.number.isRequired,
      Name: PropTypes.string.isRequired,
      RequestTime: PropTypes.string.isRequired,
      Status: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default DeliveryWithdrawTable;
