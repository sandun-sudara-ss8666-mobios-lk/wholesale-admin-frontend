import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, Chip,TablePagination,IconButton,Popover,Switch } from '@mui/material';
import { Visibility as ViewIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';

function MessagesTable({ messages }) {
  const theme = useTheme();
  const navigate = useNavigate(); // Hook to handle navigation
  const [searchTerm, setSearchTerm] = React.useState('');
  const [page, setPage] = React.useState(0); // Current page
  const [rowsPerPage, setRowsPerPage] = React.useState(5); // Rows per page

  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;
  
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
    const paginatedData = messages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);


  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  // Handle the "View" button click and navigate to the CustomerDetailView page with the SL
  const handleViewClick = (sl) => {
    navigate(`/messages/message-view/${sl}`); // Pass SL as part of the URL
  };

    // Helper function to get status chips
    const getStatusChip = (status) => {
      let color;
      switch(status) {
        case 'Replied':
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
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} md={3} sx={{ display: 'flex' }}>
            <Typography variant="h6" color="textPrimary">
            Customer Message Table
            </Typography>
        </Grid>
        {/* Search Field and Export Button */}
        <Grid
          item
          xs={12}
          md={9}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'flex-end',
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <MSearchField
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search"
              fullWidth
            />
          </Box>

<Button
            variant="contained"
            color="primary"
            sx={{
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              '&:focus': { outline: 'none' },
              height:'36px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            type="submit"
            onClick={handleClick}
          >
            Filter
          </Button>
                <Popover
                  id={id}
                  open={open}
                  anchorEl={anchorEl}
                  onClose={handleClose}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  
                >
                  
                  
                  <Grid item xs={12} container flex={'display'} flexDirection={'column'} sx={{ backgroundColor:'whitesmoke',p:2 }}>
                    <Grid item xs={12} container flex={'display'} flexDirection={'row'} alignItems={'center'} gap={{ xs: 3, sm: 9 }} justifyContent={'space-between'}>
                    <Typography variant="body2" color='primary' >Reply Sent</Typography>
                      <Switch
                        checked={messages.status}
                       // onChange={handleStatusChange(brand.id)}
                        color="primary"
                      />
                    </Grid>
                    <Grid item xs={12} container flex={'display'} flexDirection={'row'} alignItems={'center'} justifyContent={'space-between'}>
                    <Typography variant="body2" color='primary'>Reply Not Sent</Typography>
                    <Switch
                        checked={messages.status}
                       // onChange={handleStatusChange(brand.id)}
                        color="primary"
                      />
                    </Grid>
                  </Grid>
                </Popover>
        </Grid>
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
  <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
    <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse' }}>
      <thead style={{ backgroundColor: '#f4f4f4' }}>
        <tr>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer Name</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Contact Info</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Subject</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Time & Date</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Reply Status</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
        </tr>
      </thead>
      <tbody>
        {messages.length === 0 ? (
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
              <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.Name}</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.ContactInfo}</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.Subject}</td>
              <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{withdraw.TimeAndDate}</td>
              <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{getStatusChip(withdraw.ReplyStatus)}</td>  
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
    count={messages.length}
    rowsPerPage={rowsPerPage}
    page={page}
    onPageChange={handleChangePage}
    onRowsPerPageChange={handleChangeRowsPerPage}
    sx={{ '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', px: { xs: 0, sm: 2 } } }}
  />
</Box>

    </Box>
  );
}

MessagesTable.propTypes = {
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      Amount: PropTypes.number.isRequired,
      Name: PropTypes.string.isRequired,
      RequestTime: PropTypes.string.isRequired,
      Status: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default MessagesTable;
