import React, { useState } from "react";
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import { Box, Typography, Grid, Button, useTheme, Chip,TablePagination,IconButton  } from '@mui/material';
import { Download as DownloadIcon, Edit as EditIcon, Delete as DeleteIcon,Visibility as ViewIcon } from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
//import { useNavigate } from 'react-router-dom';
import MDropDown from '../MarketDropDown/MDropDown';
import NoData from '../../assets/images/nodata.png';

function InhouseSalesTable({ InhouseSale }) {

     const { control } = useForm();
  const theme = useTheme();
  const [selectedCategory, setSelectedCategory] = React.useState('');
  
  const categoryOptions = [
    { value: 'Category 1', label: 'Category 1' },
    { value: 'Category 2', label: 'Category 2' },
    { value: 'Category 3', label: 'Category 3' },
  ];

  const handleCategoryChange = (event, value) => {
    setSelectedCategory(value);
  };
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
  const paginatedData = InhouseSale.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

 

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container rowSpacing={{ xs: 1.5, sm: 0 }} alignItems="center" justifyContent="flex-start" sx={{ marginBottom: 2 }}>
        {/* Search Field and Export Button */}

        <Grid container item xs={12} sm={2}>
        <Typography variant="body1" color="textPrimary">
        Category
        </Typography>
        </Grid>
        <Grid container item xs={12} sm={6} justifyContent={"start"}>

              <MDropDown
                control={control}
                name="category"
                options={categoryOptions}
                placeholder="Select a Category"
                fullWidth
                onChange={handleCategoryChange}
              />


        </Grid>
        <Grid
        
          container
          display="flex"
          justifyContent="end"
          item xs={12} sm={4}
          gap={1}

          >           
          <Button
            variant="contained"
            sx={{
              marginLeft: { xs: 0, sm: 2 },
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
            Filter
          </Button>
        </Grid>
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
      <Box sx={{ overflowX: "auto", borderRadius: 1 }}>
        <table style={{ width: "100%", minWidth: 480, borderCollapse: "collapse" }}>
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
               Product Name
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "left",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Total Sales
              </th>
            </tr>
          </thead>
          <tbody>
            {InhouseSale.length === 0 ? (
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
              paginatedData.map((InhouseSale, index) => (
                <tr key={InhouseSale.id} style={{ "&:hover": { backgroundColor: "#f5f5f5" } }}>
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
                    {InhouseSale.ProductName}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {InhouseSale.TotalSales}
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
        count={InhouseSale.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          '& .MuiTablePagination-toolbar': {
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            px: { xs: 1, sm: 2 },
            gap: 0.5,
          },
        }}
      />
    </Box>
    </Box>
  );
}

InhouseSalesTable.propTypes = {
  InhouseSale: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      Name: PropTypes.string.isRequired,
      contactInfo: PropTypes.string.isRequired,
      totalOrder: PropTypes.number.isRequired,
      rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    })
  ).isRequired,
};

export default InhouseSalesTable;
