import React, {useState} from 'react';
import PropTypes from 'prop-types';
import {Box, Button, CircularProgress, Grid, Pagination, Typography, useTheme} from '@mui/material';
// import { IconButton } from '@mui/material';
import {Download as DownloadIcon} from '@mui/icons-material';
// import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import LoadingButton from "../Button/LoadingButton.jsx";
import {apiPost} from "../../api/apiManager.js";
// import Swal from 'sweetalert2';
// import { apiPost } from '../../api/apiManager';

function SubCategoryList({subCategories, searchTerm, setSearchTerm, loading, page, setPage, totalPages}) {
  const theme = useTheme();
    const [isLoading, setIsLoading] = useState(false)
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

    const handleExport = async () => {
        try {
            setIsLoading(true);
            const response = await apiPost({
                path: "/sub-category/export",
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
            setIsLoading(false);
        }
    };

    // Delete sub-category with confirmation
  // const handleDeleteClick = (subCategoryId) => {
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
  //           path: '/sub-category/delete',
  //           requestBody: { id: subCategoryId },
  //         });

  //         if (response.data.status === 200) {
    //           showAlterToast({
  //             icon: 'success',
  //             title: 'Sub-category has been deleted.',
  //           });
  //           window.location.reload();
  //         } else {
    //           showAlterToast({
  //             icon: 'error',
  //             title: 'Failed to delete the sub-category.',
  //           });
  //         }
  //       } catch (error) {
    //         showAlterToast({
  //           icon: 'error',
  //           title: 'There was an error deleting the sub-category.',
  //         });
  //         console.error('Error deleting sub-category:', error);
  //       }
  //     }
  //   });
  // };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Sub Category List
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

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 650, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', width: '120px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>ID</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Sub Category Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Category Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Priority</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
            {loading ? (<tr>
                    <td colSpan="5" style={{textAlign: 'center', padding: '20px'}}>
                        <CircularProgress/>
                    </td>
                </tr>) : subCategories.length === 0 ? (
                <tr>
                    <td colSpan="5" style={{textAlign: 'center', padding: '20px'}}>
                        <Typography variant="body2" color="error">
                            Error fetching data. Please try again later.
                        </Typography>
                    </td>
                </tr>) : (
                subCategories.map((subCategory) => (
                  <tr key={subCategory.id}>
                    <td style={{ padding: '12px', width: '100px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{subCategory.id}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{subCategory.subCategoryName}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{subCategory.categoryName}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{subCategory.priority}</td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        sx={{ marginRight: 1, '&:focus': { outline: 'none' } }}
                        onClick={() => navigate(`/category-setup/sub-category/edit-sub-category/${subCategory.id}`, {   state: { subCategory }  })}
                      >
                        Edit
                      </Button>
                      {/* <IconButton
                        color="primary"
                        sx={{ marginRight: 1, '&:focus': { outline: 'none' } }}
                        onClick={() => navigate(`/category-setup/sub-category/edit-sub-category/${subCategory.id}`, {
                          state: { subCategory: subCategory } // Pass the entire subCategory object
                        })}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" sx={{'&:focus': { outline: 'none' }}} onClick={() => handleDeleteClick(subCategory.id)}>
                        <DeleteIcon />
                      </IconButton> */}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
        <Box sx={{ marginTop: 2, display: 'flex', justifyContent: 'center' }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(event, value) => setPage(value)}
            color="primary"
          />
        </Box>
      </Box>

    </Box>
  );
}

SubCategoryList.propTypes = {
  subCategories: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      subCategoryName: PropTypes.string.isRequired,
      categoryName: PropTypes.string.isRequired,
      priority: PropTypes.string.isRequired,
    })
  ).isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
    loading: PropTypes.bool.isRequired,
    searchTerm: PropTypes.string.isRequired,
    setSearchTerm: PropTypes.func.isRequired,
};

export default SubCategoryList;
