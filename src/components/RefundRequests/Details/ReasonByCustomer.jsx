
import { useState } from 'react';
import { Box, Typography, useTheme, Grid, Modal, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import PropTypes from 'prop-types';

function ReasonByCustomer({data}) {
  const theme = useTheme();

  // State for lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const openLightbox = (index) => {
    setCurrentPhotoIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const goToPreviousPhoto = () => {
    setCurrentPhotoIndex((prevIndex) =>
      prevIndex === 0 ? data.photos.length - 1 : prevIndex - 1
    );
  };

  const goToNextPhoto = () => {
    setCurrentPhotoIndex((prevIndex) =>
      prevIndex === data.photos.length - 1 ? 0 : prevIndex + 1
    );
  };

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Header */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        Refund Reason by Customer
      </Typography>

      {/* Reason Text */}
      <Typography
        variant="body1"
        color={theme.typography.caption}
        sx={{ marginBottom: 2 }}
      >
        {data.reasonText}
      </Typography>

      {/* data.photos Section */}
      {data.photos && data.photos.length > 0 ? (
        <Grid container spacing={2}>
          {data.photos.map((photo, index) => (
            <Grid item xs={6} sm={4} md={3} key={index}>
              <Box
                component="img"
                src={photo}
                alt={`Refund reason photo ${index + 1}`}
                onClick={() => openLightbox(index)}
                sx={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: 1,
                  boxShadow: 1,
                  objectFit: 'cover',
                  cursor: 'pointer',
                }}
              />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Typography variant="body2" color={theme.palette.text.disabled}>
          No photos provided for this reason.
        </Typography>
      )}

      {/* Lightbox Modal */}
      <Modal open={lightboxOpen} onClose={closeLightbox}>
        <Box
          sx={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: theme.palette.background.default,
            boxShadow: 24,
            borderRadius: 2,
            p: 2,
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: 'calc(100vh - 24px)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            outline: 'none',
          }}
        >
          <IconButton
            onClick={closeLightbox}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
            }}
          >
            <CloseIcon />
          </IconButton>

          {/* Photo Display */}
          <Box
            component="img"
            src={data.photos[currentPhotoIndex]}
            alt={`Refund reason photo ${currentPhotoIndex + 1}`}
            sx={{
              maxWidth: '100%',
              maxHeight: '80vh',
              objectFit: 'contain',
            }}
          />

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, width: '100%' }}>
            <IconButton onClick={goToPreviousPhoto}>
              <ArrowBackIosNewIcon />
            </IconButton>
            <IconButton onClick={goToNextPhoto}>
              <ArrowForwardIosIcon />
            </IconButton>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}

ReasonByCustomer.propTypes = {
  data: PropTypes.shape({
    reasonText: PropTypes.string.isRequired,
    photos: PropTypes.string.isRequired,
  }).isRequired,
};

export default ReasonByCustomer;
