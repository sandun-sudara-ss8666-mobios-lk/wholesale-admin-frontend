import React, {useState} from 'react';
import PropTypes from 'prop-types';
import {Box, Button, Grid, Pagination, Typography, useTheme} from '@mui/material';
// import { IconButton } from '@mui/material';
import {Download as DownloadIcon} from '@mui/icons-material';
// import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import LoadingButton from "../Button/LoadingButton.jsx";
import {apiPost} from "../../api/apiManager.js";
// import Swal from 'sweetalert2';
// import { apiPost } from "../../api/apiManager";

function CategoryList({ categories, page, setPage, totalPages }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isLoading, setIsLoading] = useState(false)

  const theme = useTheme();
  const navigate = useNavigate();

  // const Toast = Swal.mixin({
  //   toast: true,
  //   position: 'bottom-right',
  //   showConfirmButton: false,
  //   timer: 3000,
  //   timerProgressBar: true,
  //   didOpen: (toast) => {
  //     toast.onmouseenter = Swal.stopTimer;
  //     toast.onmouseleave = Swal.resumeTimer;
  //   },
  // });

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  // Filter categories based on search term
  const filteredOrders = categories.filter((order) =>
    order.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = async () => {
    try {
      setIsLoading(true)
      const response = await apiPost({
        path: "/categories/export",
        requestBody: {
          sortBy: "modified_datetime",
          order: "DESC",
          search: searchTerm || "",
        },
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "exported_report.xlsx";
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsLoading(false)
    }
  };

  // Delete category with confirmation
  // const handleDeleteClick = async (categoryId) => {
  //   Swal.fire({
  //     title: 'Are you sure?',
  //     text: 'This action cannot be undone.',
  //     icon: 'warning',
  //     showCancelButton: true,
  //     confirmButtonText: 'Yes, delete it!',
  //     cancelButtonText: 'No, cancel!',
  //     confirmButtonColor: theme.palette.error.main,
  //     cancelButtonColor: theme.palette.grey[600],
  //   }).then(async (result) => {
  //     if (result.isConfirmed) {
  //       try {
  //         const response = await apiPost({
  //           path: '/categories/delete',
  //           requestBody: { id: categoryId },
  //         });
  //         if (response.data.status === 200) {
  //           showAlterToast({
  //             icon: 'success',
  //             title: 'Category has been deleted.',
  //           });
  //           setPage(1); // Reset to first page after deletion
  //         } else {
  //           showAlterToast({
  //             icon: 'error',
  //             title: 'Failed to delete the category.',
  //           });
  //         }
  //       } catch (error) {
  //         showAlterToast({
  //           icon: 'error',
  //           title: 'There was an error deleting the category.',
  //         });
  //         console.error('Error deleting category:', error);
  //       }
  //     }
  //   });
  // };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Header Section */}
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Category List
          </Typography>
        </Grid>

        <Grid
          item
          xs={12}
          sm="auto"
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: { xs: 1.5, sm: 0 },
          }}
        >
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />

          <LoadingButton
              variant="outlined"
              isLoading={isLoading}
              text="Export"
              prefixIcon={DownloadIcon}
              onClick={handleExport}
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
              }}
          />
        </Grid>
      </Grid>

      {/* Table Section */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 650, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', width: '7%', textAlign: 'center', fontWeight: 'bold', fontSize: theme.typography.body2.fontSize }}>
                  ID
                </th>
                <th style={{ padding: '10px', width: '20%', textAlign: 'center', fontWeight: 'bold', fontSize: theme.typography.body2.fontSize }}>
                  Category Image
                </th>
                <th style={{ padding: '10px', width: '24%', textAlign: 'left', fontWeight: 'bold', fontSize: theme.typography.body2.fontSize }}>
                  Name
                </th>
                <th style={{ padding: '10px', width: '16%', textAlign: 'left', fontWeight: 'bold', fontSize: theme.typography.body2.fontSize }}>
                  Priority
                </th>
                <th style={{ padding: '10px', width: '15%', textAlign: 'left', fontWeight: 'bold', fontSize: theme.typography.body2.fontSize }}>
                  Home Category Status
                </th>
                <th style={{ padding: '10px', width: '15%', textAlign: 'center', fontWeight: 'bold', fontSize: theme.typography.body2.fontSize }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img
                        src={NoData}
                        alt="No Data"
                        style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }}
                      />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ padding: '12px', paddingLeft: '35px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {order.id}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      <img
                        src={order.categoryImage}
                        alt="Category"
                        style={{
                          width: '50px',
                          height: '50px',
                          objectFit: 'cover',
                          borderRadius: '4px',
                        }}
                      />
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {order.name}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {order.priority}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {order.homeCategoryStatus}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
                    {/* <IconButton
                      color="primary"
                      sx={{ marginRight: 1, '&:focus': { outline: 'none' } }}
                      onClick={() => navigate(`/category-setup/category/edit-category/${order.id}`, {
                        state: { category: order }
                      })}
                    >
                      <EditIcon />
                    </IconButton> */}
                      <Button
                        variant="outlined" 
                        size="small" 
                        color="primary" 
                        sx={{ marginRight: 1, '&:focus': { outline: 'none' } }}
                        onClick={() => navigate(`/category-setup/category/edit-category/${order.id}`, {
                          state: { category: order }
                        })}
                      >
                        Edit
                      </Button>
                      {/* <IconButton
                        color="error"
                        sx={{ '&:focus': { outline: 'none' } }}
                        onClick={() => handleDeleteClick(order.id)}
                      >
                        <DeleteIcon />
                      </IconButton> */}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>

        {/* Pagination Section */}
        {filteredOrders.length > 0 && (
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            color="primary"
            size="large"
            sx={{ marginTop: 2, display: 'flex', justifyContent: 'center', '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
          />
        )}
      </Box>
    </Box>
  );
}

CategoryList.propTypes = {
  categories: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
};

export default CategoryList;
