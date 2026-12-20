import {useState} from "react";
import {Box, Grid, ThemeProvider, Typography, useMediaQuery, useTheme,} from "@mui/material";
import {createTheme} from "@mui/material/styles";
import LoadingButton from "@mui/lab/LoadingButton";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as Yup from "yup";
import Logo from "../../assets/images/Logo.png";
import {useLocation, useNavigate} from "react-router-dom";
import {apiPost} from "../../api/apiManager";
import {showAlterToast} from "../../utils/swalHelper.js";

// Theme Setup
const otpTheme = createTheme({
  palette: {
    primary: {
      light: "#7B45A8",
      main: "#4E148C",
      dark: "#380F6B",
      contrastText: "#FFFFFF",
    },
  },
});

// OTP Validation Schema
const validationSchema = Yup.object().shape({
  otp: Yup.string()
    .length(6, "OTP must be exactly 6 digits")
    .matches(/^[0-9]+$/, "OTP must contain only digits")
    .required("OTP is required"),
});

export function OtpVerificationView() {
  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      otp: "",
    },
  });

  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const emailOrPhone = location.state?.emailOrPhone || "";

  const onSubmit = async (data) => {
    setLoading(true);
    const otp = data.otp;

    try {
      const response = await apiPost({
        path: "/auth/verify-otp",
        requestBody: {
          emailOrPhone: emailOrPhone,
          role: "vendor",
          otp: otp,
        },
      });

      if (response.status === 200 || response.status === 201) {
          showAlterToast({
          icon: "success",
          title: "OTP Verified Successfully",
        });
        navigate("/reset-password", {
          state: { emailOrPhone: emailOrPhone, otp: data.otp },
        });
      } else {
        throw new Error("OTP verification failed");
      }
    } catch {
        showAlterToast({
        icon: "error",
        title: "OTP Verification Failed",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const otpArray = watch("otp").split("");
    otpArray[index] = value;
    setValue("otp", otpArray.join(""));

    // Auto focus to the next box after entering a digit
    if (value && index < 5) {
      document.querySelector(`input[name="otp-${index + 1}"]`).focus();
    }
  };

  return (
    <ThemeProvider theme={otpTheme}>
      <Grid
        container
        sx={{
          minHeight: "100vh",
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
          <Box sx={{ textAlign: "center", mt: -4 }}>
            <Box
              component="img"
              src={Logo}
              alt="Logo"
              sx={{
                width: isSmallScreen ? 100 : 120,
                marginY: 3,
                objectFit: "contain",
              }}
            />
          </Box>

          <Typography
            variant="h5"
            sx={{
              mt: -3,
              fontWeight: "bold",
              textAlign: "center",
              fontSize: isSmallScreen
                ? theme.typography.h5.fontSize
                : theme.typography.h4.fontSize,
              color: theme.palette.text.primary,
            }}
          >
            Enter OTP
          </Typography>

          <Typography
            variant="body2"
            sx={{
              textAlign: "center",
              width: { xs: "100%", sm: "80%" },
              ml: "auto",
              mr: "auto",
              mb: 3,
              fontSize: isSmallScreen
                ? theme.typography.body2.fontSize
                : theme.typography.body1.fontSize,
              color: theme.palette.text.secondary,
            }}
          >
            Please enter the OTP sent to your email or phone number.
          </Typography>

          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", gap: { xs: 0.75, sm: 1 } }}
            >
              {[...Array(6)].map((_, index) => (
                <input
                  key={index}
                  type="text"
                  name={`otp-${index}`}
                  maxLength="1"
                  style={{
                    width: isSmallScreen ? "100%" : "40px",
                    maxWidth: "40px",
                    minWidth: 0,
                    height: "40px",
                    textAlign: "center",
                    fontSize: isSmallScreen ? "1.25rem" : "1.5rem",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    outline: "none",
                    fontWeight: "bold",
                    color: "#333",
                  }}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                />
              ))}
            </Box>
            {errors.otp && (
              <Typography
                variant="body2"
                color="error"
                sx={{ textAlign: "center", mt: 1 }}
              >
                {errors.otp.message}
              </Typography>
            )}

            <Box sx={{ textAlign: "center", mt: 4 }}>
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
                Verify OTP
              </LoadingButton>
            </Box>
          </Box>

          <Box sx={{ textAlign: "center", mt: 2 }}>
            <Typography
              sx={{
                cursor: "pointer",
                color: theme.palette.primary.main,
                fontSize: isSmallScreen
                  ? theme.typography.body2.fontSize
                  : theme.typography.body1.fontSize,
              }}
              onClick={() => navigate("/forgot-password")}
            >
              Resend OTP
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </ThemeProvider>
  );
}
