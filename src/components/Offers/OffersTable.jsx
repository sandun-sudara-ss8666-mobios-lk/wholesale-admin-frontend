import React from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  Pagination,
  Switch,
  Typography,
  useTheme,
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import { apiPut } from '../../api/apiManager';
import NoData from '../../assets/images/nodata.png';
import AddOfferModal from './AddOfferModal';
import { confirmDialog, showAlterToast } from '../../utils/swalHelper.js';

function OffersTable({
  offers = [],
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  fetchOffers,
}) {
  const theme = useTheme();
  const [offerList, setOfferList] = React.useState(offers);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingOffer, setEditingOffer] = React.useState(null);

  // Keep local list in sync with parent prop
  React.useEffect(() => {
    setOfferList(offers);
  }, [offers]);

  const handleAddOfferClick = () => {
    setEditingOffer(null);
    setIsModalOpen(true);
  };

  const handleEditOfferClick = (offer) => {
    setEditingOffer(offer);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingOffer(null);
  };

  const handleAddOffer = (newOffer) => {
    setOfferList((prev) => [newOffer, ...prev]);
    fetchOffers();
  };

  const handleUpdateOffer = (updatedOffer) => {
    setOfferList((prev) =>
      prev.map((offer) => (offer.id === updatedOffer.id ? updatedOffer : offer))
    );
    fetchOffers();
  };

  const handleToggleActive = async (offerId, currentStatus) => {
    try {
      const response = await apiPut({
        path: `/offer/${offerId}`,
        requestBody: { is_active: !currentStatus },
      });

      if (response?.data?.status === 200 || response?.data?.status === 201) {
        setOfferList((prev) =>
          prev.map((offer) =>
            offer.id === offerId ? { ...offer, is_active: !currentStatus } : offer
          )
        );
        showAlterToast({ icon: 'success', title: 'Status updated successfully!' });
      } else {
        showAlterToast({ icon: 'error', title: 'Failed to update status.' });
      }
    } catch (error) {
      showAlterToast({ icon: 'error', title: 'There was an error updating the status.' });
      console.error('Error updating offer status:', error);
    }
  };

  const handleDeleteClick = (offerId) => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'This will permanently delete the offer.',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPut({
            path: `/offer/${offerId}`,
            requestBody: { is_deleted: true },
          });

          if (response?.data?.status === 200 || response?.data?.status === 201) {
            setOfferList((prev) => prev.filter((offer) => offer.id !== offerId));
            showAlterToast({ icon: 'success', title: 'Offer has been deleted.' });
          } else {
            showAlterToast({ icon: 'error', title: 'Failed to delete the offer.' });
          }
        } catch (error) {
          showAlterToast({ icon: 'error', title: 'There was an error deleting the offer.' });
          console.error('Error deleting offer:', error);
        }
      }
    });
  };

  const getDiscountChip = (type, amount) => (
    <Chip
      label={type === 'PERCENT' ? `${amount} %` : `${amount}`}
      color={type === 'PERCENT' ? 'info' : 'secondary'}
      size="small"
      sx={{ fontWeight: 600 }}
    />
  );

  const formatDate = (isoDate) => {
    if (!isoDate) return '—';
    return new Date(isoDate).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const cellStyle = {
    padding: '12px 10px',
    borderBottom: '1px solid #f0f0f0',
    fontSize: theme.typography.body2.fontSize,
    textAlign: 'center',
    verticalAlign: 'middle',
  };

  const headerStyle = {
    padding: '12px 10px',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: theme.typography.body2.fontSize,
    whiteSpace: 'nowrap',
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <AddOfferModal
        open={isModalOpen}
        onClose={handleModalClose}
        onAdd={handleAddOffer}
        onUpdate={handleUpdateOffer}
        editingOffer={editingOffer}
      />

      {/* Table Header Row */}
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Grid item>
          <Typography variant="h6" color="textPrimary">
            Offers Table
          </Typography>
        </Grid>
        <Grid item>
          <Button
            variant="contained"
            onClick={handleAddOfferClick}
            sx={{
              height: '36px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
              px: 2,
            }}
          >
            Add Offer
          </Button>
        </Grid>
      </Grid>

      {/* Table */}
      <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
        <table style={{ width: '100%', minWidth: 900, borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f4f4f4' }}>
            <tr>
              <th style={headerStyle}>SL</th>
              <th style={headerStyle}>Title</th>
              <th style={headerStyle}>Discount Amount</th>
              <th style={headerStyle}>Slice Label</th>
              <th style={headerStyle}>Priority</th>
              <th style={headerStyle}>Min Order</th>
              <th style={headerStyle}>Start Date</th>
              <th style={headerStyle}>End Date</th>
              <th style={headerStyle}>Active</th>
              <th style={headerStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {offerList.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '24px' }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <img
                      src={NoData}
                      alt="No Data"
                      style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }}
                    />
                    <Typography variant="body2" color="textSecondary">
                      No offers found. Click &quot;Add Offer&quot; to create one.
                    </Typography>
                  </Box>
                </td>
              </tr>
            ) : (
              offerList.map((offer, index) => (
                <tr key={offer.id}>
                  <td style={cellStyle}>{(currentPage - 1) * 10 + index + 1}</td>
                  <td style={{ ...cellStyle, textAlign: 'left', maxWidth: 180 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: 180,
                      }}
                      title={offer.title}
                    >
                      {offer.title}
                    </Typography>
                  </td>
                  <td style={cellStyle}>{getDiscountChip(offer.discount_type , offer.discount_value)}</td>
                  <td style={cellStyle}>
                    <Typography variant="body2">{offer.slice_label}</Typography>
                  </td>
                  <td style={cellStyle}>{offer.priority}</td>
                  <td style={cellStyle}>
                    {Number(offer.min_order_amount).toLocaleString()}
                  </td>
                  <td style={cellStyle}>{formatDate(offer.start_date)}</td>
                  <td style={cellStyle}>{formatDate(offer.end_date)}</td>
                  <td style={cellStyle}>
                    <Switch
                      checked={Boolean(offer.is_active)}
                      onChange={() => handleToggleActive(offer.id, offer.is_active)}
                      color="primary"
                    />
                  </td>
                  <td style={cellStyle}>
                    <IconButton
                      color="primary"
                      onClick={() => handleEditOfferClick(offer)}
                      sx={{ '&:focus': { outline: 'none' } }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteClick(offer.id)}
                      sx={{ '&:focus': { outline: 'none' } }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Box>

      {offerList.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={onPageChange}
            color="primary"
            showFirstButton
            showLastButton
            sx={{ '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
          />
        </Box>
      )}
    </Box>
  );
}

OffersTable.propTypes = {
  offers: PropTypes.array,
  currentPage: PropTypes.number,
  totalPages: PropTypes.number,
  onPageChange: PropTypes.func,
  fetchOffers: PropTypes.func.isRequired,
};

export default OffersTable;
