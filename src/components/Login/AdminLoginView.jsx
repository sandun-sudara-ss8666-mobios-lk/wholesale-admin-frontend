import {useForm} from "react-hook-form";
import LoadingButton from "@mui/lab/LoadingButton";
import {Box, Grid, ThemeProvider, Typography, useTheme} from "@mui/material";
import {createTheme} from "@mui/material/styles";
import {useEffect, useRef, useState} from "react";
import {apiPost} from "../../api/apiManager";
import {useNavigate} from "react-router-dom";
import Logo from "../../assets/images/Logo.png";
import MTextField from "../../components/MarketTextField/MTextField";
import MPasswordField from "../../components/MarketPasswordField/MPasswordField";
import {useDispatch} from "react-redux";
import {loginAction} from "../../reducers/auth.reducer";
import * as Yup from "yup";
import {yupResolver} from "@hookform/resolvers/yup";
import {showAlterToast} from "../../utils/swalHelper.js";

const loginTheme = createTheme({
  palette: {
    primary: {
      light: "#7B45A8",
      main: "#4E148C",
      dark: "#380F6B",
      contrastText: "#FFFFFF",
    },
  },
});

const phoneNumberRegex = /^[0-9]{10}$/;

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .test("email-or-phone", "Invalid email or phone number", (value) => {
      const isValidEmail = Yup.string().email().isValidSync(value);
      const isValidPhone = phoneNumberRegex.test(value);
      return isValidEmail || isValidPhone;
    })
    .required("Email or phone number is required"),
  password: Yup.string().required("Password is required"),
});

export function AdminLoginView() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
  });
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [rememberMe, setRememberMe] = useState(false);

  const hasFetchedRef = useRef(false);

  // Check if the token is valid on component mount
  useEffect(() => {
    if (hasFetchedRef.current) return;
    const storedRfToken = localStorage.getItem("rf_token");
    const storedRemember = localStorage.getItem("remember") === "true";

    if (storedRfToken && storedRemember) {
      hasFetchedRef.current = true;
      apiPost({
        path: "/auth/refresh-token",
        requestBody: { refresh_token: storedRfToken },
      })
        .then((response) => {
          const newAccessToken = response.data.data.access_token;
          const newRfToken = response.data.data.refresh_token;
          localStorage.setItem("access_token", newAccessToken);
          localStorage.setItem("rf_token", newRfToken);
          dispatch(
            loginAction({
              token: newAccessToken,
              userData: response.data.data,
              expiry: response.data.data.expiry,
            })
          );
          navigate("/dashboard"); // Navigate to dashboard if token refresh is successful
        })
        .catch(() => {});
    }
  }, [dispatch, navigate]); // Add tokenRefreshed to dependencies to track if the refresh has been done

  const onSubmit = async (formData) => {
    try {
      // Call the API to log in
      const response = await apiPost({
        path: "/auth/admin/login",
        requestBody: {
          email: formData.email,
          password: formData.password,
        },
      });

      // Handle success response
      if (response.status === 201) {
        const { access_token, ...userData } = response.data.data; // Extract access_token and userData

        // Save token in localStorage
        localStorage.setItem("access_token", access_token);
        localStorage.setItem("rf_token", userData.refresh_token);

        // Save "Remember Me" status in localStorage
        localStorage.setItem("remember", rememberMe ? "true" : "false");

        dispatch(
          loginAction({
            token: access_token,
            userData: userData,
            expiry: response.data.data.expiry,
          })
        );
        navigate("/dashboard");


          showAlterToast({
          icon: "success",
          title: "Admin signed in",
        });
      }
    } catch (error) {
      // Show error toast message on failure


        showAlterToast({
        icon: "error",
        title: error?.response?.data?.message || "Something went wrong.",
      });
    }
  };

  return (
    <ThemeProvider theme={loginTheme}>
      <Grid
        container
        sx={{
          minHeight: "100vh",
          p: 2,
          backgroundColor: theme.palette.background.default, // Use background color from theme
        }}
        justifyContent="center"
        alignItems="center"
      >
        <Grid
          item
          xs={12}
          sm={8}
          md={4}
          sx={{
            backgroundColor: theme.palette.background.paper, // Card background color from the theme
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3, // Increased border radius for more rounded corners
            boxShadow: 3,
          }}
        >
          {/* Logo */}
          <Box sx={{ textAlign: "center", mt: -4 }}>
            <Box
              component="img"
              src={Logo}
              alt="Logo"
              sx={{
                width: 120,
                marginY: 3,
                objectFit: "contain", // Ensures the image fits within the box
                borderRadius: 0, // Make sure it is square or rectangular, no rounding
              }}
            />
          </Box>

          {/* Welcome text */}
          <Typography
            variant="h5"
            sx={{
              mt: -3,
              fontWeight: "bold",
              textAlign: "center",
              fontSize: { xs: theme.typography.h5.fontSize, sm: theme.typography.h4.fontSize }, // Use theme's typography
              color: theme.palette.text.primary,
            }}
          >
            WELCOME
          </Typography>

          {/* Description */}
          <Typography
            variant="body2"
            sx={{
              textAlign: "center",
              width: { xs: "100%", sm: "80%" },
              ml: "auto",
              mr: "auto",
              mb: 3,
              fontSize: theme.typography.body2.fontSize, // Use theme's typography
              color: theme.palette.text.secondary, // Use secondary color for description
            }}
          >
            Sign in to access your administrative account and manage your
            platform efficiently.
          </Typography>

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* Email/Phone input field */}
              <MTextField
                name="email"
                control={control}
                label="Email / Phone Number"
                placeholder="Enter your email or phone number"
                error={!!errors.email}
                helperText={errors?.email?.message}
              />

              {/* Password input field */}
              <MPasswordField
                name="password"
                control={control}
                label="Password"
                placeholder="Enter your password"
                error={!!errors.password}
                helperText={errors?.password?.message}
              />
            </Box>

            {/* Remember Me and Forgot Password moved to top */}
            {/* <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={3}
            >
              <Box display="flex" alignItems="center">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)} // Toggle checkbox value
                />
                <Typography
                  sx={{
                    ml: 0.5,
                    fontSize: theme.typography.body2.fontSize,
                    color: theme.palette.text.primary,
                  }}
                >
                  Remember Me
                </Typography>
              </Box>
            </Box> */}

            {/* Sign In Button */}
            <Box sx={{ textAlign: "center", mt: 4 }}>
              <LoadingButton
                fullWidth
                size="large"
                type="submit"
                variant="contained"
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
                Sign In
              </LoadingButton>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </ThemeProvider>
  );
}
