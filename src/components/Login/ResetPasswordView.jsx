import {useState} from "react";
import {Box, Grid, ThemeProvider, Typography, useTheme} from "@mui/material";
import {createTheme} from "@mui/material/styles";
import LoadingButton from "@mui/lab/LoadingButton";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as Yup from "yup";
import Logo from "../../assets/images/Logo.png";
import loginHero from "../../assets/images/loginHero.png";
import {useLocation, useNavigate} from "react-router-dom";
import {apiPost} from "../../api/apiManager";
import MTextField from "../../components/MarketTextField/MTextField";
import {showAlterToast} from "../../utils/swalHelper.js";

// Theme Setup
const resetPasswordTheme = createTheme({
  palette: {
    primary: {
      light: "#7B45A8",
      main: "#4E148C",
      dark: "#380F6B",
      contrastText: "#FFFFFF",
    },
  },
});

// Validation Schema for Reset Password
const validationSchema = Yup.object().shape({
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm Password is required"),
});


export function ResetPasswordView() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
  });

  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const emailOrPhone = location.state?.emailOrPhone || "";
  const otp = location.state?.otp || "";

  const onSubmit = async (data) => {
    setLoading(true);
    console.log("Form submitted with data:", data);

    // Prepare the request body
    const requestBody = {
      emailOrPhone: emailOrPhone,
      role: "vendor",
      otp: otp,
      newPassword: data.password,
    };

    // Log the request body to see what data is being sent to the API
    console.log("Request Body:", requestBody);

    try {
      const response = await apiPost({
        path: "/auth/reset-password",
        requestBody: requestBody,
      });

      console.log("API Response:", response);
      if (response.status === 200 || response.status === 201) {
          showAlterToast({
          icon: "success",
          title: "Password reset successfully!",
        });
        navigate("/"); // Redirect to login page after resetting password
      } else {
          showAlterToast({
          icon: "error",
          title: "Failed to reset password. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error during API call:", error);

      // Extract error message from the response
      const errorMessage =
        error.response?.data?.message ||
        "An error occurred. Please try again later.";

        showAlterToast({
        icon: "error",
        title: "Error",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={resetPasswordTheme}>
      <Grid
        container
        sx={{
          minHeight: "100vh",
          backgroundColor: theme.palette.background.default,
        }}
      >
        {/* Hero Image Section - Left Half */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            display: { xs: "none", md: "flex" },
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            backgroundImage: `url(${loginHero})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* Reset Password form - Right Half */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            backgroundColor: "#D3F2F8",
            p: { xs: 2.5, sm: 4 },
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
          }}
        >
          <Box sx={{ textAlign: "center", width: "100%", maxWidth: "400px" }}>
            <Box
              component="img"
              src={Logo}
              alt="Logo"
              sx={{
                width: 120,
                marginY: 3,
                objectFit: "contain",
              }}
            />

            <Typography
              variant="h5"
              sx={{
                mt: -1,
                fontWeight: "bold",
                textAlign: "center",
                fontSize: { xs: "22px", sm: "28px" },
                color: theme.palette.text.primary,
              }}
            >
              Reset Your Password
            </Typography>

            <Typography
              variant="body2"
              sx={{
                textAlign: "center",
                mb: 3,
                fontSize: theme.typography.body2.fontSize,
                color: theme.palette.text.secondary,
              }}
            >
              Please enter your new password and confirm it to reset your
              password.
            </Typography>

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
                {/* New Password Field */}
                <MTextField
                  name="password"
                  control={control}
                  label="New Password"
                  type="password"
                  placeholder="Enter your new password"
                  error={!!errors.password}
                  isBlueborder={true}
                  helperText={errors?.password?.message}
                />

                {/* Confirm Password Field */}
                <MTextField
                  name="confirmPassword"
                  control={control}
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm your new password"
                  error={!!errors.confirmPassword}
                  isBlueborder={true}
                  helperText={errors?.confirmPassword?.message}
                />
              </Box>

              <Box sx={{ textAlign: "center", mt: 4 }}>
                <LoadingButton
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  loading={loading}
                  loadingPosition="center"
                  sx={{
                    color: "#000000",
                    borderRadius: 2,
                    background:
                      "linear-gradient(135deg, #314F87 0%, #2FB6CE 50%, #314F87 100%)",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #2a4276 0%, #28a5b8 50%, #2a4276 100%)",
                    },
                    "&:disabled": {
                      background:
                        "linear-gradient(135deg, #314F87 0%, #2FB6CE 50%, #314F87 100%)",
                      opacity: 0.6,
                    },
                  }}
                >
                  Reset Password
                </LoadingButton>
              </Box>
            </Box>

            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Typography
                sx={{
                  cursor: "pointer",
                  color: "#000000",
                  fontSize: theme.typography.body2.fontSize,
                }}
                onClick={() => navigate("/")}
              >
                Back to Login
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </ThemeProvider>
  );
}
