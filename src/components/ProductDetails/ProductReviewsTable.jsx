import PropTypes from 'prop-types';
import {Box, IconButton, Pagination, Typography, useTheme} from '@mui/material';
import {Delete as DeleteIcon, Visibility as ViewIcon} from '@mui/icons-material';
import NoData from '../../assets/images/nodata.png';
import {apiPost} from '../../api/apiManager';
import {confirmDialog, showAlterToast} from "../../utils/swalHelper.js";


function ProductReviewsTable({ reviews = [], page, totalPages, setPage, fetchReviews }) {
  const theme = useTheme();

  const handleDelete = async (reviewId) => {
      confirmDialog({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: '/review/delete',
            requestBody: { id: reviewId },
          });
          if (response.data.status === 200) {
              showAlterToast({
              icon: 'success',
              title: 'Review deleted successfully',
            });
            fetchReviews();
          } else {
              showAlterToast({
              icon: 'error',
              title: 'Failed to delete review',
            });
          }
        } catch (error) {
          console.error('Error deleting review:', error);
            showAlterToast({
            icon: 'error',
            title: 'Error deleting review',
            text: error.message || 'An error occurred while deleting the review.',
          });
        }
      }
    });
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                  SL
                </th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                  Review ID
                </th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                  Reviewer
                </th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                  Rating
                </th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                  Review
                </th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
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
                reviews.map((review, index) => (
                  <tr key={review.id}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {review.id}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {review.user.name}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {review.rating} / 5
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {review.review_description}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <IconButton color="primary" sx={{ marginRight: 1 }}>
                        <ViewIcon />
                      </IconButton>
                      <IconButton color="error" sx={{ marginRight: 1 }} onClick={() => handleDelete(review.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      {/* Pagination Section */}
      {reviews.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{
            marginTop: 2,
            display: 'flex',
            justifyContent: 'center',
            '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' },
          }}
        />
      )}
    </Box>
  );
}

ProductReviewsTable.propTypes = {
  reviews: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  fetchReviews: PropTypes.func.isRequired,
};

export default ProductReviewsTable;
