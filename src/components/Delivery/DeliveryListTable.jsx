import React, { useState } from "react";
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, Chip,TablePagination,IconButton  } from '@mui/material';
import { Download as DownloadIcon, Edit as EditIcon, Delete as DeleteIcon,Visibility as ViewIcon } from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
//import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';

function DeliveryListTable({ deliveryList }) {
  const theme = useTheme();
  //const navigate = useNavigate(); // Hook to handle navigation
  const [searchTerm, setSearchTerm] = React.useState('');

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  // Export function (You can replace this with actual export logic)
  const handleExport = () => {
    console.log('Exporting delivery Data...');
  };

      // Helper function to get status chips
      const getStatusChip = (status) => {
        let color;
        switch(status) {
          case 'Active':
            color = 'success';
            break;
          case 'Inactive':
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


      const [page, setPage] = useState(0); // Current page
  const [rowsPerPage, setRowsPerPage] = useState(5); // Rows per page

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
  const paginatedData = deliveryList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

 

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        {/* Search Field and Export Button */}
        <Grid item xs={12} md={6}>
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
          md={6}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: { xs: 'stretch', md: 'flex-end' },
            alignItems: 'center',
            gap: { xs: 1, sm: 2 },
          }}
        >           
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
          </Button>
          <Button
            variant="contained"
            sx={{
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '200px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={'handleNavigate'}
          >
            <AddIcon
              sx={{
                fontSize: '16px',
                marginRight: 0.5,
                color: 'inherit',
              }}
            />
            Add Delivery Man
          </Button></Grid>
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
      <Box sx={{ overflowX: "auto", borderRadius: 1 }}>
        <table style={{ width: "100%", minWidth: "700px", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#f4f4f4" }}>
            <tr>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                SL
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "left",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Name
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "left",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Contact Info
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Total Orders
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Rating
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Status
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {deliveryList.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                  <Box sx={{ textAlign: "center" }}>
                    <img
                      src={NoData}
                      alt="No Data"
                      style={{ width: "135px", marginBottom: "5px", marginTop: "5px" }}
                    />
                    <Typography variant="body2" color="textSecondary">
                      No Data Found
                    </Typography>
                  </Box>
                </td>
              </tr>
            ) : (
              paginatedData.map((DeliveryMan, index) => (
                <tr key={DeliveryMan.id} style={{ "&:hover": { backgroundColor: "#f5f5f5" } }}>
                  <td
                    style={{
                      padding: "12px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {page * rowsPerPage + index + 1}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {DeliveryMan.Name}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {DeliveryMan.contactInfo}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {DeliveryMan.totalOrder}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {DeliveryMan.rating}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {getStatusChip(DeliveryMan.Status)}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, whiteSpace: 'nowrap' }}>
                      <IconButton color="primary" sx={{ '&:focus': { outline: 'none'} }}>
                          <EditIcon />
                          {/*This is the edit button */}
                        </IconButton>
                      <IconButton color="primary" sx={{ '&:focus': { outline: 'none'} }}>
                          <ViewIcon />
                          {/*This is the edit button */}
                        </IconButton>
                        <IconButton  color="error" sx={{ '&:focus': { outline: 'none'}}}>
                          {/*This is the delete button */}
                          <DeleteIcon />
                        </IconButton>
                    </Box>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Box>
      {/* Pagination Component */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={deliveryList.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Box>
    </Box>
  );
}

DeliveryListTable.propTypes = {
  deliveryList: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      Name: PropTypes.string.isRequired,
      contactInfo: PropTypes.string.isRequired,
      totalOrder: PropTypes.number.isRequired,
      rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    })
  ).isRequired,
};

export default DeliveryListTable;
