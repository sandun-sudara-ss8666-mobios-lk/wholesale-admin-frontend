import {useState} from 'react';
import PropTypes from 'prop-types';
import {Box, Button, CircularProgress, Grid, Pagination, Typography, useTheme} from '@mui/material';
import {Download as DownloadIcon} from '@mui/icons-material';
import NoData from '../../assets/images/nodata.png';
import MSearchField from '../MarketSearchField/MSearchField';
import {useNavigate} from 'react-router-dom';
import {apiPost} from "../../api/apiManager.js";
import LoadingButton from "../Button/LoadingButton.jsx";

function SubSubSubCategoryList({
                                 subCategories,
                                 searchTerm,
                                 setSearchTerm,
                                 loading,
                                 page,
                                 setPage,
                                 totalPages,
                                 error
                               }) {
  const theme = useTheme();
  const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false)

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

  // Edit a sub-sub-sub-category by navigating to the edit page
  const handleEditClick = (subSubSubCategory) => {
    navigate(`/category-setup/sub-sub-sub-category/edit-sub-sub-sub-category/${subSubSubCategory.id}`, {
      state: { subSubSubCategory } // Pass the entire subCategory object to the edit page
    });
  };

    const handleExport = async () => {
        try {
            setIsLoading(true);
            const response = await apiPost({
                path: "/sub-sub-sub-category/export", requestBody: {
                    sortBy: "modified_datetime", order: "DESC", search: searchTerm || "", // use debounced term from parent
                }, responseType: "blob",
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
            console.error("Export error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // Delete sub-sub-sub-category with confirmation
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
  //           path: '/sub-sub-sub-category/delete',
  //           requestBody: { id: subCategoryId },
  //         });

  //         if (response.data.status === 200) {
    //           showAlterToast({
  //             icon: 'success',
  //             title: 'Sub-category has been deleted.',
  //           });
  //           window.location.reload(); // Reload page to update list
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
            Sub Sub Sub Category List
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
                text={"Export"}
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
          <table style={{ width: '100%', minWidth: 780, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', width: '100px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>ID</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Sub Sub Sub Category Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Sub Sub Category Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Sub Category Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Category Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Priority</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <CircularProgress />
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <Typography variant="body2" color="error">
                      Error fetching data. Please try again later.
                    </Typography>
                  </td>
                </tr>
              ) : subCategories.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                subCategories.map((subCategory) => (
                  <tr key={subCategory.id}>
                    <td style={{ padding: '12px', width: '100px', textAlign: 'center', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {subCategory.id}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {subCategory.subSubSubCategoryName}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {subCategory.subSubCategoryName}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {subCategory.subCategoryName}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {subCategory.categoryName}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      {subCategory.priority}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        sx={{ marginRight: 1, '&:focus': { outline: 'none' } }}
                        onClick={() => handleEditClick(subCategory)}
                      >
                        Edit
                      </Button>
                      {/* <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none' } }} onClick={() => handleEditClick(subCategory)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" sx={{ '&:focus': { outline: 'none' } }} onClick={() => handleDeleteClick(subCategory.id)}>
                        <DeleteIcon />
                      </IconButton> */}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
          <Pagination count={totalPages} page={page} onChange={(_, newPage) => setPage(newPage)} />
        </Box>
      </Box>
    </Box>
  );
}

SubSubSubCategoryList.propTypes = {
  subCategories: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.bool.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
};

export default SubSubSubCategoryList;
