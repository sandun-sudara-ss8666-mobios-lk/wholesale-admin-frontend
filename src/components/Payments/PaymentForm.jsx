import { useState } from 'react';
import { Card, CardContent, Typography, Box, IconButton, Button, Grid, CardActionArea, CircularProgress } from '@mui/material';
import { CreditCard, AttachMoney, Delete } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import MTextField from '../MarketTextField/MTextField';
import PropTypes from 'prop-types';
import { useUserName } from '../../hooks/useUserData';

const PaymentForm = ({
  paymentMethod,
  setPaymentMethod,
  file,
  setFile,
  fileType,
  setFileType,
  remarks,
  setRemarks,
  handleSubmit,
  isSubmitting,
}) => {
  const { control } = useForm();
  const userName = useUserName();
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate(); // Initialize navigate function

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    setErrorMessage(''); // Clear error message when changing payment method
  };

  const handleFileDelete = () => {
    setFile(null);
    setFileType('');
  };

  const { getRootProps, getInputProps } = useDropzone({
    accept: "image/*,application/pdf",
    onDrop: (acceptedFiles) => {
      const uploadedFile = acceptedFiles[0];
      setFile(uploadedFile);
      setFileType(uploadedFile.type);
      setErrorMessage(''); // Clear error message when a file is uploaded
    },
  });

  const validateAndSubmit = () => {
    if (paymentMethod === 'cash' && !file) {
      setErrorMessage('File upload is required for cash payments.');
    } else {
      handleSubmit();
    }
  };

  const handleCancel = () => {
    navigate('/settings/my-subscription'); // Navigate to the desired route
  };

  return (
    <Card sx={{ padding: { xs: 1.5, sm: 3 } }}>
      <CardContent>
        <Typography variant="h6" sx={{ marginBottom: 2 }}>Billed To</Typography>
        <MTextField
          name="name"
          control={control}
          variant="outlined"
          margin="normal"
          disabled
          value={userName || ''}
        />

        <Typography variant="h6" sx={{ marginTop: 2 }}>Payment Method</Typography>

        {/* Payment Method Options with Cards */}
        <Grid container spacing={2} sx={{ marginTop: 2 }}>
          <Grid item xs={6}>
            <Card
              sx={{
                border: paymentMethod === 'card' ? '2px solid #3f51b5' : '2px solid #ccc',
                cursor: 'pointer',
                transition: '0.3s',
                '&:hover': {
                  boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
                },
              }}
              onClick={() => handlePaymentMethodChange('card')}
            >
              <CardActionArea>
                <CardContent sx={{ textAlign: 'center' }}>
                  <CreditCard sx={{ fontSize: 40, color: '#3f51b5' }} />
                  <Typography variant="body1" sx={{ marginTop: 1 }}>Card</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
          <Grid item xs={6}>
            <Card
              sx={{
                border: paymentMethod === 'cash' ? '2px solid #3f51b5' : '2px solid #ccc',
                cursor: 'pointer',
                transition: '0.3s',
                '&:hover': {
                  boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
                },
              }}
              onClick={() => handlePaymentMethodChange('cash')}
            >
              <CardActionArea>
                <CardContent sx={{ textAlign: 'center' }}>
                  <AttachMoney sx={{ fontSize: 40, color: '#3f51b5' }} />
                  <Typography variant="body1" sx={{ marginTop: 1 }}>Cash</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>

        {/* Show Upload Area for Cash payment */}
        {paymentMethod === 'cash' && (
          <Box sx={{ marginTop: 3 }}>
            <Typography variant="body2" color="textSecondary">
              Upload Pay Slip (Image or PDF)
            </Typography>
            <Box
              {...getRootProps()}
              sx={{
                border: "2px dashed #3f51b5",
                padding: 2,
                textAlign: "center",
                cursor: "pointer",
                borderRadius: 1,
                backgroundColor: "#f9f9f9",
              }}
            >
              <input {...getInputProps()} />
              <Typography variant="body2" color="textSecondary">
                Drag & drop your pay slip here, or click to select a file
              </Typography>
            </Box>

            {file && fileType.startsWith("image") && (
              <Box sx={{ marginTop: 2, display: 'flex', justifyContent: 'center', position: 'relative' }}>
                <img
                  src={URL.createObjectURL(file)}
                  alt="Uploaded file preview"
                  style={{ maxWidth: "100%", maxHeight: 200 }}
                />
                <IconButton
                  sx={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    color: "red",
                  }}
                  onClick={handleFileDelete}
                >
                  <Delete />
                </IconButton>
              </Box>
            )}

            {file && fileType === "application/pdf" && (
              <Box sx={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => window.open(URL.createObjectURL(file), "_blank")}
                  sx={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {file.name}
                </Button>
                <IconButton
                  sx={{ color: "red" }}
                  onClick={handleFileDelete}
                >
                  <Delete />
                </IconButton>
              </Box>
            )}

            <MTextField
              name="remarks"
              control={control}
              label="Remarks"
              variant="outlined"
              fullWidth
              multiline
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional comments or additional information"
            />

            {errorMessage && (
              <Typography variant="body2" color="error" sx={{ marginTop: 2 }}>
                {errorMessage}
              </Typography>
            )}
          </Box>
        )}

        <Grid container spacing={2} sx={{ marginTop: 3 }}>
          <Grid item xs={12} sm={4}>
            <Button variant="outlined" color="error" fullWidth onClick={handleCancel}>
              Cancel
            </Button>
          </Grid>
          <Grid item xs={12} sm={8}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={validateAndSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Subscribe'
              )}
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

PaymentForm.propTypes = {
  paymentMethod: PropTypes.string.isRequired,
  setPaymentMethod: PropTypes.func.isRequired,
  file: PropTypes.object,
  setFile: PropTypes.func.isRequired,
  fileType: PropTypes.string,
  setFileType: PropTypes.func.isRequired,
  remarks: PropTypes.string,
  setRemarks: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
};

export default PaymentForm;
