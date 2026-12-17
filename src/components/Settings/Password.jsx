import {Backdrop, Box, Button, Fade, Grid, Modal, Typography} from "@mui/material";
import MPasswordField from "../MarketPasswordField/MPasswordField";
import {useTheme} from '@mui/material/styles';
import {useForm} from "react-hook-form";
import {useState} from "react";
import LockIcon from '@mui/icons-material/Lock';
import axios from 'axios';
import {useUserId} from '../../hooks/useUserData';
import {useDispatch} from 'react-redux';
import {logoutAction} from '../../reducers/auth.reducer';
import {useNavigate} from 'react-router-dom';
import LoadingButton from '@mui/lab/LoadingButton';
import {showAlterToast} from "../../utils/swalHelper.js";

const Password = () => {
  const theme = useTheme();
  const { control } = useForm();
    const [formData, setFormData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [fieldErrors, setFieldErrors] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const userId = useUserId();
  const [openModal, setOpenModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFieldErrors(prev => {
      const errors = { ...prev };
      // Required field validation
      if (name === 'currentPassword') {
        errors.currentPassword = value ? '' : 'Current password is required';
      }
      if (name === 'newPassword') {
        errors.newPassword = value ? '' : 'New password is required';
      }
      if (name === 'confirmPassword') {
        errors.confirmPassword = value ? '' : 'Please confirm your password';
      }
      // Password match validation
      const newPassword = name === 'newPassword' ? value : formData.newPassword;
      const confirmPassword = name === 'confirmPassword' ? value : formData.confirmPassword;
      if (newPassword && confirmPassword && newPassword !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      } else if (confirmPassword) {
        errors.confirmPassword = '';
      }
      return errors;
    });
  };


  const handleSubmit = async () => {
    // Prevent submit if any error or empty field
    if (Object.values(fieldErrors).some(Boolean) || Object.values(formData).some(v => !v)) {
      return;
    }
    setIsSaving(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/vendor/update-password`, {
        id: userId,
        current_password: formData.currentPassword,
        new_password: formData.newPassword,
      });
      console.log('Password updated successfully:', response.data);
      setOpenModal(true);
    } catch (error) {
      console.error('Error updating password:', error);
        showAlterToast({
        icon: 'error',
        title: error.response.data.message || 'Failed to update password. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    // Dispatch logout action to clear Redux state
    dispatch(logoutAction());

    // Clear localStorage (in case you store anything related to the session)
    localStorage.clear();

    // Redirect based on user role
    navigate('/');
  };

  const handleCopy = (event) => {
    event.preventDefault();
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Form Section */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: theme.typography.h6.fontWeight,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 1,
            marginY: 1,
          }}
        >
          <LockIcon /> Password
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={12} md={12}>
            <MPasswordField
              name="currentPassword"
              required
              label="Current Password"
              placeholder="Enter here your current password"
              control={control}
              value={formData.currentPassword}
              onChange={handleInputChange}
              onCopy={handleCopy}
              error={!!fieldErrors.currentPassword}
              helperText={fieldErrors.currentPassword}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            <MPasswordField
              name="newPassword"
              required
              label="New Password"
              placeholder="Password minimum 8 characters"
              control={control}
              value={formData.newPassword}
              onChange={handleInputChange}
              onCopy={handleCopy}
              error={!!fieldErrors.newPassword}
              helperText={fieldErrors.newPassword}
            />
          </Grid>
            <Grid item xs={12} sm={12} md={12}>
                <MPasswordField
                    name="confirmPassword"
                    required
                    label="Confirm Password"
                    placeholder="Re-enter your new password"
                    control={control}
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    onCopy={handleCopy}
                    error={!!fieldErrors.confirmPassword}
                    helperText={fieldErrors.confirmPassword}
                />
            </Grid>
        </Grid>
        {/* Replace Button with LoadingButton for Save */}
        <LoadingButton
          variant="contained"
          sx={{ alignSelf: "flex-end" }}
          onClick={handleSubmit}
          loading={isSaving}
          disabled={Object.values(fieldErrors).some(Boolean) || Object.values(formData).some(v => !v)}
        >
          Save
        </LoadingButton>
      </Box>

      {/* Modal Section */}
      <Modal
        open={openModal}
        onClose={() => {}}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
      >
        <Fade in={openModal}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: 'calc(100vw - 24px)', sm: 'fit-content' },
              maxWidth: 'calc(100vw - 24px)',
              maxHeight: 'calc(100vh - 24px)',
              overflowY: 'auto',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: { xs: 2.5, sm: 4 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              borderRadius: 1,
            }}
          >
            <Typography variant="h4" component="h2" sx={{ color: theme.palette.success.main }}>
              Password Updated Successfully!
            </Typography>
            <Typography variant="h6" sx={{ mt: 2, textAlign: 'center' }}>
              You will be logged out. Please log in again with your new password.
            </Typography>
            <Button variant="contained" sx={{ mt: 3 }} onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}

export default Password;

