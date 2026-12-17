import {useState} from 'react';
import {Box, Grid, ThemeProvider, Typography, useMediaQuery, useTheme} from '@mui/material';
import {createTheme} from '@mui/material/styles';
import LoadingButton from '@mui/lab/LoadingButton';
import {useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import MTextField from '../../components/MarketTextField/MTextField';
import Logo from '../../assets/images/Logo.png';
import {useNavigate} from 'react-router-dom';
import {apiPost} from '../../api/apiManager';
import {showAlterToast} from "../../utils/swalHelper.js";


const forgotPasswordTheme = createTheme({
  palette: {
    primary: {
      light: "#7B45A8",
      main: "#4E148C",
      dark: "#380F6B",
      contrastText: "#FFFFFF",
    },
  },
});

const validationSchema = Yup.object().shape({
  contact: Yup.string()
    .test('email-or-phone', 'Invalid email or phone number', (value) => {
      const phoneRegex = /^[0-9]{10}$/;
      const emailRegex = /\S+@\S+\.\S+/;
      return phoneRegex.test(value) || emailRegex.test(value);
    })
    .required("Email or phone number is required"),
});

export function ForgotPasswordView() {
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(validationSchema),
  });

  const theme = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const onSubmit = async (data) => {
    setLoading(true);
    console.log("Form submitted with data:", data);
    try {
      const response = await apiPost({
        path: '/auth/forgot-password',
        requestBody: {
          emailOrPhone: data.contact,
          role: 'vendor',
        },
      });

      console.log("API Response:", response);
      if (response.status === 200 || response.status === 201) {
          showAlterToast({
          icon: 'success',
          title: 'Password reset OTP has been sent to your email or phone number!',
        });
        navigate('/otp-verification', { state: { emailOrPhone: data.contact } });
      } else {
          showAlterToast({
          icon: 'error',
          title: 'Failed to send password reset OTP. Please try again.',
        });
      }
    } catch (error) {
      console.error("Error during API call:", error);

      // Extract error message from the response
      const errorMessage = error.response?.data?.message || "An error occurred. Please try again later.";

        showAlterToast({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={forgotPasswordTheme}>
      <Grid
        container
        sx={{
          minHeight: '100vh',
          p: 2,
          backgroundColor: theme.palette.background.default,
        }}
        justifyContent="center"
        alignItems="center"
      >
        <Grid
          item
          xs={12}
          sm={10}
          md={6}
          lg={4}
          sx={{
            backgroundColor: theme.palette.background.paper,
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3,
            boxShadow: 3,
          }}
        >
          <Box sx={{ textAlign: 'center', mt: -4 }}>
            <Box
              component="img"
              src={Logo}
              alt="Logo"
              sx={{
                width: isSmallScreen ? 100 : 120,
                marginY: 3,
                objectFit: 'contain',
              }}
            />
          </Box>

          <Typography
            variant="h5"
            sx={{
              mt: -3,
              fontWeight: 'bold',
              textAlign: 'center',
              fontSize: isSmallScreen ? theme.typography.h5.fontSize : theme.typography.h4.fontSize,
              color: theme.palette.text.primary,
            }}
          >
            Forgot Password
          </Typography>

          <Typography
            variant="body2"
            sx={{
              textAlign: 'center',
              width: { xs: '100%', sm: '80%' },
              ml: 'auto',
              mr: 'auto',
              mb: 3,
              fontSize: isSmallScreen ? theme.typography.body2.fontSize : theme.typography.body1.fontSize,
              color: theme.palette.text.secondary,
            }}
          >
            Enter your email or phone number to receive a link to reset your password.
          </Typography>

          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <MTextField
                name="contact"
                control={control}
                label="Email or Phone Number"
                placeholder="Enter your email or phone number"
                error={!!errors.contact}
                helperText={errors?.contact?.message}
              />
            </Box>

            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <LoadingButton
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                
                loading={loading}
                loadingPosition="center"
                sx={{
                  borderRadius: 2,
                  backgroundColor: theme.palette.primary.main,
                  "&:hover": {
                    backgroundColor: theme.palette.primary.dark,
                  },
                  "&:disabled": {
                    backgroundColor: theme.palette.primary.light,
                    opacity: 0.6,
                  },
                }}
              >
                Send OTP
              </LoadingButton>
            </Box>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography
              sx={{
                cursor: 'pointer',
                color: theme.palette.primary.main,
                fontSize: isSmallScreen ? theme.typography.body2.fontSize : theme.typography.body1.fontSize,
              }}
              onClick={() => navigate('/')}
            >
              Back to Login
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </ThemeProvider>
  );
}
