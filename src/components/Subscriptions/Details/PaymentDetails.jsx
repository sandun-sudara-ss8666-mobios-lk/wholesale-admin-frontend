import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, useTheme, Link, CircularProgress, Tooltip, Dialog } from '@mui/material';
import { PictureAsPdfOutlined } from '@mui/icons-material'; 

function PaymentDetails({ paySlip, remark,paymentMethod ="" }) {
  const theme = useTheme();
  const [isImageLoading, setImageLoading] = React.useState(true);
  const [imageDialogOpen, setImageDialogOpen] = React.useState(false);
  const [imageToView, setImageToView] = React.useState('');

  const isPDF = (url) => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname.toLowerCase();
      return pathname.endsWith('.pdf');
    } catch {
      return false;
    }
  };

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleViewImage = (url) => {
    setImageToView(url);
    setImageDialogOpen(true);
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
        <strong>Payment Details</strong>
      </Typography>

      {/* Pay Slip */}
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Payment Method : </strong> {paymentMethod}
      </Typography>
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Pay Slip :</strong>
      </Typography>

      {paySlip.endsWith("media/?type=payment") ? (
  <Typography variant="body2" sx={{ marginBottom: 1 }}>
    Pay slip not available
  </Typography>
) : isPDF(paySlip) ? (
        <Tooltip title="Click to view PDF" arrow>
          <Link
            href={paySlip}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'left', textDecoration: 'none', color: theme.palette.text.primary }}
          >
            <PictureAsPdfOutlined sx={{ marginBottom: 1, fontSize: 100 }} />
            <Typography variant="body1">
              {paySlip.split('/').pop()}
            </Typography>
          </Link>
        </Tooltip>
      ) : (
        <Box sx={{ display: 'flex', justifyContent: 'left', marginTop: 1, position: 'relative' }}>
          {isImageLoading && <CircularProgress sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />}
          <img
            src={paySlip}
            alt="Pay Slip"
            style={{
              width: '100%',
              maxWidth: '400px',
              height: 'auto',
              objectFit: 'cover',
              borderRadius: '8px',
            }}
            onLoad={handleImageLoad}
            onClick={() => handleViewImage(paySlip)}
          />
        </Box>
      )}

      {/* Remark */}
      <Typography variant="body2" sx={{ marginTop: 2, overflowWrap: 'anywhere' }}>
        <strong>Remark :</strong> {remark}
      </Typography>

      {/* Dialog for viewing image or PDF */}
      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        {isPDF(imageToView) ? (
          <iframe
            src={imageToView}
            title="PDF Preview"
            width="100%"
            height="600px"
            style={{ border: 'none', maxHeight: '80vh' }}
          ></iframe>
        ) : (
          <img
            src={imageToView}
            alt="Preview"
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              objectFit: 'contain',
            }}
          />
        )}
      </Dialog>
    </Box>
  );
}

PaymentDetails.propTypes = {
  paySlip: PropTypes.string.isRequired,
  remark: PropTypes.string.isRequired,
};

export default PaymentDetails;
