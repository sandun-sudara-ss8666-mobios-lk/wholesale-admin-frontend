import PropTypes from 'prop-types';
import {Box, Button, Chip, CircularProgress, Grid, Modal, Pagination, Typography, useTheme} from '@mui/material';
import {Download as DownloadIcon} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {useState} from 'react';
import {confirmDialog} from "../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function PendingBannersTable({
                               banners = [],
                               page,
                               totalPages,
                               setPage,
                               searchTerm,
                               setSearchTerm,
                               handleApprove,
                               handleReject,
                               loading
                             }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleApproveClick = (bannerId) => {
      confirmDialog({
      title: 'Are you sure?',
      text: 'You want to approve this banner?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, approve it!',
      cancelButtonText: 'No, cancel!',
    }).then((result) => {
      if (result.isConfirmed) {
        handleApprove(bannerId);
      }
    });
  };

  const handleRejectClick = (bannerId) => {
      confirmDialog({
      title: 'Are you sure?',
      text: 'You want to reject this banner?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, reject it!',
      cancelButtonText: 'No, cancel!',
    }).then((result) => {
      if (result.isConfirmed) {
        handleReject(bannerId);
      }
    });
  };

  const handleOpenModal = (imageUrl) => {
    setSelectedImage(imageUrl);
    setOpen(true);
  };

  const handleCloseModal = () => {
    setOpen(false);
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm={6}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />
        </Grid>
        <Grid item xs={12} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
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
          >
            <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />
            Export
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 700, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Banner</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Shop</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
            {loading ? (
                    <tr>
                      <td colSpan="7" style={{textAlign: 'center', padding: '20px'}}>
                        <CircularProgress/>
                      </td>
                    </tr>
                ) :
                banners.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                banners.map((banner, index) => (
                  <tr key={banner.id}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                      }}
                      onClick={() => handleOpenModal(`${BASE_URL}/media/${banner.banner_image}?type=banner`)}
                    >
                      <img
                        src={`${BASE_URL}/media/${banner.banner_image}?type=banner`}
                        alt={`Banner ${index + 1}`}
                        style={{ width: '150px', height: '50px', marginRight: '10px' }}
                      />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {banner?.shop?.name ?? 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      <Chip label={banner.is_approved} color="warning" size="small" />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        onClick={() => handleApproveClick(banner.id)}
                        sx={{ marginRight: 1 }}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={() => handleRejectClick(banner.id)}
                      >
                        Reject
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      {banners.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{ marginTop: 2, display: 'flex', justifyContent: 'center', '&:focus': { outline: 'none'}, '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
        />
      )}

      <Modal
        open={open}
        onClose={handleCloseModal}
        aria-labelledby="image-modal"
        aria-describedby="image-modal-description"
      >
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: { xs: 'calc(100vw - 24px)', sm: 'auto' }, maxWidth: 'calc(100vw - 24px)', maxHeight: 'calc(100vh - 24px)', overflowY: 'auto', bgcolor: 'background.paper', boxShadow: 24, p: { xs: 2, sm: 4 }, borderRadius: 2 }}>
          <img src={selectedImage} alt="Banner" style={{ maxWidth: '100%', maxHeight: '100%' }} />
        </Box>
      </Modal>
    </Box>
  );
}

PendingBannersTable.propTypes = {
  banners: PropTypes.array,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  handleApprove: PropTypes.func.isRequired,
  handleReject: PropTypes.func.isRequired,
  limit: PropTypes.number,
  loading: PropTypes.bool,
};

export default PendingBannersTable;
