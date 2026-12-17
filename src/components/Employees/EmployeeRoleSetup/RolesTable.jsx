import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, IconButton, Switch, TablePagination } from '@mui/material';
import { Download as DownloadIcon,Visibility as ViewIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../../MarketSearchField/MSearchField';
import NoData from '../../../assets/images/nodata.png';
//import Select from '@mui/material/Select';

function RolesTable({ employee, handleStatusToggle}) {
  const theme = useTheme();
  const navigate = useNavigate(); // Hook to handle navigation
  const [searchTerm, setSearchTerm] = React.useState('');
 // const [age, setAge] = React.useState('');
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
        // const paginatedData = employee.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);



  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  // Export function (You can replace this with actual export logic)
  const handleExport = () => {
    console.log('Exporting employee Data...');
    console.log(employee);
  };

  // Handle the "View" button click and navigate to the CustomerDetailView page with the SL
  const handleViewClick = (sl) => {
    navigate(`/customers/employee-list/employee-detail-view/${sl}`); // Pass SL as part of the URL
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between"   
      sx={{
        marginBottom: 2
  }}>
        <Grid item xs={12} md={7} sx={{ display: 'flex' }}>
            <Typography variant="h6" color="textPrimary">
            Employee Roles
            </Typography>
        </Grid>
        {/* Search Field and Export Button */}
        <Grid item xs={12} sm={7} md={3} sx={{ display: 'flex', justifyContent: { xs: 'stretch', md: 'flex-end' }, mt: { xs: 0, md: 1 } }}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
        <Grid
          display="flex"
          justifyContent="flex-end"
          item xs={12} sm={5} md={2}
          > 
              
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
          </Button></Grid>
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
  <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
    <table style={{ width: '100%', minWidth: '650px', borderCollapse: 'collapse' }}>
      <thead style={{ backgroundColor: '#f4f4f4' }}>
        <tr>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Role Name</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Modules</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Created At</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
          <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
        </tr>
      </thead>
      <tbody>
        {employee.length === 0 ? (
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
          employee
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((employee, index) => (
              <tr key={employee.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                  {page * rowsPerPage + index + 1}
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{employee.RoleName}</td>
                <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{employee.Modules}</td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{employee.CreatedAt}</td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                  <Switch
                    checked={employee.Status === 'Active'}
                    onChange={() => handleStatusToggle(employee.id)}
                    color="primary"
                  />
                </td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
                  <IconButton onClick={() => handleViewClick(employee.id)} color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'} }}>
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
    count={employee.length}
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

RolesTable.propTypes = {
  employee: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      Modules: PropTypes.array.isRequired,
      RoleName: PropTypes.string.isRequired,
      CreatedAt: PropTypes.string.isRequired,
      Status: PropTypes.string.isRequired,
    })
  ).isRequired,
  handleStatusToggle: PropTypes.func.isRequired, // Fixed this line to expect a function
};


export default RolesTable;
