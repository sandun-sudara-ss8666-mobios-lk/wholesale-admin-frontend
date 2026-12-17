import {useForm} from "react-hook-form";
import LoadingButton from "@mui/lab/LoadingButton";
import {Box, Grid, ThemeProvider, Typography, useTheme} from "@mui/material";
import {createTheme} from "@mui/material/styles";
import {apiPost} from "../../api/apiManager";
import {useNavigate, useSearchParams} from "react-router-dom";
import {useCallback, useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import Logo from "../../assets/images/Logo.png";
import loginHero from "../../assets/images/loginHero.png";
import MTextField from "../../components/MarketTextField/MTextField";
import MPasswordField from "../../components/MarketPasswordField/MPasswordField";
import {useDispatch} from "react-redux";
import {loginAction} from "../../reducers/auth.reducer";
import * as Yup from "yup";
import {yupResolver} from "@hookform/resolvers/yup";
import CaptchaComponent from "./captcha.jsx";
import MainFooter from "../../components/Footer/MainFooter";
import LoadingSpinner from "../LoadingSpinner/LoadingSpinner.jsx";
import {showAlterToast} from "../../utils/swalHelper.js";


// Shown INSTEAD of the form while the URL token is being verified.
// No absolute positioning, so nothing from the form (e.g. captcha) can show through.
const TokenVerifyLoader = ({ dots }) => {
    return (
        <Box
            sx={{
                minHeight: 260, // keeps the layout from jumping
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
            }}
            aria-live="polite"
            role="status"
        >
            <LoadingSpinner />
            <Typography
                textAlign="center"
                sx={{
                    mt: 2,
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#084c91",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                Verifying your account
                <Box
                    component="span"
                    sx={{
                        display: "inline-block",
                        width: "2em",
                        textAlign: "left",
                        ml: 0.5,
                    }}
                >
                    {dots}
                </Box>
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    mt: 0.5,
                    fontSize: "0.85rem",
                    color: "#314F87",
                    fontWeight: 500,
                }}
            >
                Please wait while we log you in...
            </Typography>
        </Box>
    );
};

TokenVerifyLoader.propTypes = {
    dots: PropTypes.string,
};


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
    captcha: Yup.string().required("Please complete the puzzle verification"),
});

export function VendorLoginView() {
    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: {errors},
    } = useForm({
        resolver: yupResolver(validationSchema),
    });
    const [searchParams] = useSearchParams();

    const theme = useTheme();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [rememberMe] = useState(false);
    const formRef = useRef({});
    const hasFetchedRef = useRef(false);
    const hasTokenRunRef = useRef(false);
    // Only "verifying" when there is actually a token in the URL
    const [tokenVerifying, setTokenVerifying] = useState(() => !!searchParams.get("token"));
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [dots, setDots] = useState("");

    useEffect(() => {
        if (!tokenVerifying) return;
        const interval = setInterval(() => {
            setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
        }, 500);
        return () => clearInterval(interval);
    }, [tokenVerifying]);

    const onSubmit = async (formData) => {
        if (!formData.captcha || formData.captcha !== "VALIDATED") {
            showAlterToast({
                icon: "error",
                title: "Please complete the puzzle verification",
            });
            return;
        }

        try {
            setIsLoggingIn(true);
            const response = await apiPost({
                path: "/auth/vendor/login",
                requestBody: {
                    email: formData.email,
                    password: formData.password,
                },
            });

            if (response.status === 201 || response.status === 200) {
                saveTokenDetails(response);
            }
        } catch (error) {
            formRef.current?.resetCaptcha?.();
            showAlterToast({
                icon: "error",
                title:
                    error?.response?.data?.message ||
                    "Invalid credentials. Please try again.",
            });
        } finally {
            setIsLoggingIn(false);
        }
    };


    const saveTokenDetails = useCallback((response) => {
        const responseData = response?.data?.data || {};
        const { access_token, refresh_token, ...restData } = responseData;
        const rfToken = refresh_token || responseData.refresh_token;

        if (access_token) {
            localStorage.setItem("access_token", access_token);
        }
        if (rfToken) {
            localStorage.setItem("rf_token", rfToken);
        }
        localStorage.setItem("remember", rememberMe ? "true" : "false");

        const userData = {
            ...restData,
            ...(rfToken ? { refresh_token: rfToken } : {}),
        };

        dispatch(
            loginAction({
                token: access_token,
                userData: userData,
                expiry: responseData.expiry || null,
            })
        );
        showAlterToast({
            icon: "success",
            title: response?.data?.message || "Vendor logged in successfully",
        });
        navigate("/dashboard");
    }, [dispatch, navigate, rememberMe]);

    const loginWithToken = useCallback(async (token) => {
        try {
            setTokenVerifying(true);
            const response = await apiPost({
                path: "/auth/vendor/login",
                requestBody: {
                    token: token,
                },
            });

            if (response?.status === 200 || response?.status === 201) {
                saveTokenDetails(response);
            } else {
                throw new Error(response?.data?.message || "Invalid or expired temporary token");
            }
        } catch (error) {
            navigate(window.location.pathname, {replace: true});
            showAlterToast({
                icon: "error",
                title: error?.response?.data?.message || error?.message || "Invalid or expired temporary token",
            });
        } finally {
            setTokenVerifying(false);
        }
    }, [navigate, saveTokenDetails]);

    // Check if the token is valid on component mount (refresh token)
    useEffect(() => {
        if (hasFetchedRef.current) return;
        const urlToken = searchParams.get("token");
        if (urlToken) return; // Skip stored refresh check when URL token is present

        const storedRfToken = localStorage.getItem("rf_token");
        const storedRemember = localStorage.getItem("remember") === "true";

        if (storedRfToken && storedRemember) {
            hasFetchedRef.current = true;
            apiPost({
                path: "/auth/refresh-token",
                requestBody: {refresh_token: storedRfToken},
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
                .catch(() => {
                });
        }
    }, [dispatch, navigate, searchParams]);

    useEffect(() => {
        const gatewayUrl = localStorage.getItem("gatewayUrl");
        const paymentMethod = localStorage.getItem("paymentMethod"); // also retrieve this
        const status = localStorage.getItem("response");
        if (paymentMethod === "card") {
            const getPaymentDetails = async () => {
                try {
                    if (status == 200 || status == 201) {
                        showAlterToast({
                            icon: "success",
                            title: "Card Payment Successful!",
                        });

                        navigate("/settings/my-subscription");
                    } else {
                        showAlterToast({
                            icon: "error",
                            title: "Card Payment Failed",
                        });
                        navigate("/settings/my-subscription");
                    }

                    localStorage.removeItem("paymentMethod");
                    localStorage.removeItem("gatewayUrl");
                    localStorage.removeItem("response");
                    console.log("local storege 1", paymentMethod);
                    console.log("local storege 2", gatewayUrl);
                    console.log("local storege 3", status);
                } catch (error) {
                    console.error("Failed to fetch payment details", error);
                }
            };

            getPaymentDetails();
        }
    }, [navigate]);

    // Token login from URL parameter
    useEffect(() => {
        const token = searchParams.get("token");
        if (token && !hasTokenRunRef.current) {
            hasTokenRunRef.current = true;
            loginWithToken(token);
        }
    }, [searchParams, loginWithToken]);


    return (
        <ThemeProvider theme={loginTheme}>
            <Grid
                container
                sx={{
                    minHeight: "100vh",
                    backgroundColor: theme.palette.background.default,
                    position: "relative",
                }}
            >
                {/* Hero Image Section - Left Half */}
                <Grid
                    item
                    xs={0}
                    md={6}
                    sx={{
                        display: {xs: "none", md: "flex"},
                        justifyContent: "center",
                        alignItems: "center",
                        minHeight: {xs: 0, md: "100vh"},
                        backgroundImage: `url(${loginHero})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                    }}
                />

                {/* Login form - Right Half */}
                <Grid
                    item
                    xs={12}
                    md={6}
                    sx={{
                        backgroundColor: "#D3F2F8",
                        p: {xs: 2, sm: 4},
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        minHeight: {xs: "100vh", md: "100vh"},
                        position: "relative",
                    }}
                >
                    <Box sx={{textAlign: "center", width: "100%", maxWidth: "400px", pb: {xs: 12, sm: 8, md: 5}}}>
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
                                fontSize: {xs: "22px", sm: "28px"},
                                color: theme.palette.text.primary,
                            }}
                        >
                            Welcome to Biz Buddy Shops
                        </Typography>

                        <Typography
                            variant="body2"
                            sx={{
                                textAlign: "center",
                                mb: 3,
                                fontSize: {xs: "14px", sm: theme.typography.body2.fontSize},
                                color: theme.palette.text.secondary,
                            }}
                        >
                            Sign in to manage your online shop with ease.
                        </Typography>

                        {/* While verifying the URL token: show ONLY the loader.
                            The form (and captcha) is not rendered at all. */}
                        {tokenVerifying ? (
                            <TokenVerifyLoader dots={dots} />
                        ) : (
                            <Box
                                component="form"
                                onSubmit={handleSubmit(onSubmit)}
                                aria-busy={isLoggingIn}
                            >
                                <Box sx={{display: "flex", flexDirection: "column", gap: 1.2}}>
                                    <MTextField
                                        name="email"
                                        control={control}
                                        label="Email / Phone Number"
                                        placeholder="Enter your email or phone number"
                                        error={!!errors.email}
                                        isBlueborder={true}
                                        disabled={isLoggingIn}
                                        helperText={errors?.email?.message}
                                    />

                                    <MPasswordField
                                        name="password"
                                        control={control}
                                        label="Password"
                                        placeholder="Enter your password"
                                        error={!!errors.password}
                                        disabled={isLoggingIn}
                                        helperText={errors?.password?.message}
                                    />

                                    <CaptchaComponent
                                        formRef={formRef}
                                        register={register}
                                        setValue={setValue}
                                        error={errors?.captcha}
                                    />
                                </Box>

                                <Box
                                    display="flex"
                                    flexDirection={{xs: "column", sm: "row"}}
                                    justifyContent="space-between"
                                    alignItems="center"
                                    mt={2}
                                >
                                    <Typography
                                        sx={{
                                            cursor: isLoggingIn ? "default" : "pointer",
                                            color: "#000000",
                                            fontSize: {xs: "14px", sm: theme.typography.body2.fontSize},
                                            opacity: isLoggingIn ? 0.6 : 1,
                                        }}
                                        onClick={() => {
                                            if (!isLoggingIn) {
                                                navigate("/forgot-password");
                                            }
                                        }}
                                    >
                                        Forgot Password?
                                    </Typography>
                                    {/*<Typography*/}
                                    {/*    sx={{*/}
                                    {/*        cursor: "pointer",*/}
                                    {/*        color: "#000000",*/}
                                    {/*        fontSize: {xs: "14px", sm: theme.typography.body2.fontSize},*/}
                                    {/*    }}*/}
                                    {/*    onClick={() => navigate("/sign-up")}*/}
                                    {/*>*/}
                                    {/*    {"I don't have an Account"}*/}
                                    {/*</Typography>*/}
                                </Box>

                                <Box sx={{textAlign: "center", mt: 4}}>
                                    <LoadingButton
                                        fullWidth
                                        size="large"
                                        type="submit"
                                        variant="contained"
                                        loading={isLoggingIn}
                                        disabled={isLoggingIn}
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
                                        Log in
                                    </LoadingButton>
                                </Box>
                            </Box>
                        )}
                    </Box>

                </Grid>
            </Grid>
            <Box sx={{width: "100%", position: "fixed", left: 0, bottom: 0, zIndex: 10}}>
                <MainFooter/>
            </Box>
        </ThemeProvider>
    );
}