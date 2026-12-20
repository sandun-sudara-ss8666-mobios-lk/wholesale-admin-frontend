import { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import {
    Box,
    Button,
    Card,
    Fade,
    IconButton,
    Paper,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import InputPhoneNumber from "../../MarketPhoneInput/InputPhoneNumber.jsx";
import { DEFAULT_BANNER_IMAGE_SVG } from "./promotionPopupDefaults.js";

export const PromotionPopupModal = ({
    open,
    onClose,
    config,
    selectedColorPalette,
    onSubmitLead,
    isPreview = false,
    previewMode = "desktop",
}) => {
    const theme = useTheme();
    const isMobileBreakpoint = useMediaQuery(theme.breakpoints.down("sm"));
    const isMobile = previewMode === "mobile" || (!isPreview && isMobileBreakpoint);

    const [fullName, setFullName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("94");
    const [email, setEmail] = useState("");
    const [nameError, setNameError] = useState("");
    const [contactError, setContactError] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [couponCode, setCouponCode] = useState("");
    const [copied, setCopied] = useState(false);

    // Reset form when modal opens
    useEffect(() => {
        if (open) {
            setFullName("");
            setPhoneNumber(config?.content?.defaultCountry === "lk" ? "94" : "");
            setEmail("");
            setNameError("");
            setContactError("");
            setIsSubmitted(false);
            setCopied(false);
        }
    }, [open, config]);

    // Handle Escape key
    const handleKeyDown = useCallback(
        (event) => {
            if (event.key === "Escape") {
                onClose?.();
            }
        },
        [onClose]
    );

    useEffect(() => {
        if (open && !isPreview) {
            window.addEventListener("keydown", handleKeyDown);
            return () => window.removeEventListener("keydown", handleKeyDown);
        }
    }, [open, isPreview, handleKeyDown]);

    const bannerSrc =
        config?.bannerImage?.preview ||
        config?.bannerImage?.url ||
        DEFAULT_BANNER_IMAGE_SVG;

    const layout = config?.layout || "image_left";
    const primaryColor = selectedColorPalette?.primary || "#D81159";
    const contactMethod = config?.content?.contactMethod || "phone";

    const validateForm = () => {
        let valid = true;
        if (!fullName.trim()) {
            setNameError("Please enter your name");
            valid = false;
        } else {
            setNameError("");
        }

        if (contactMethod === "email") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email.trim() || !emailRegex.test(email)) {
                setContactError("Please enter a valid email address");
                valid = false;
            } else {
                setContactError("");
            }
        } else {
            const cleanPhone = (phoneNumber || "").replace(/[^0-9]/g, "");
            if (!cleanPhone || cleanPhone.length < 9) {
                setContactError("Please enter a valid phone number");
                valid = false;
            } else {
                setContactError("");
            }
        }

        return valid;
    };

    const handleSubmit = async (e) => {
        e?.preventDefault?.();
        if (!validateForm()) return;

        const generatedCode = "PROMO" + Math.floor(1000 + Math.random() * 9000);
        setCouponCode(generatedCode);

        const leadData = {
            name: fullName.trim(),
            contact: contactMethod === "email" ? email.trim() : phoneNumber,
            contactMethod,
            countryCode: config?.content?.defaultCountry || "lk",
            submittedAt: new Date().toISOString(),
        };

        if (typeof onSubmitLead === "function") {
            await onSubmitLead(leadData);
        }

        setIsSubmitted(true);
    };

    const handleCopyCoupon = () => {
        if (couponCode && navigator.clipboard) {
            navigator.clipboard.writeText(couponCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 3000);
        }
    };

    if (!open) return null;

    // Render Banner Column
    const renderBanner = () => (
        <Box
            sx={{
                width: isMobile
                    ? "100%"
                    : { xs: "100%", md: layout === "form_only" ? "0%" : "50%" },
                minHeight: isMobile ? 220 : { xs: 220, md: 440 },
                height: isMobile ? { xs: 240, sm: 280 } : "auto",
                alignSelf: "stretch",
                flexShrink: 0,
                display: layout === "form_only" ? "none" : "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                position: "relative",
                backgroundColor: "transparent",
                p: 0,
            }}
        >
            <Box
                component="img"
                src={bannerSrc}
                alt="Promotion Banner"
                sx={{
                    width: "100%",
                    height: "100%",
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                }}
            />
        </Box>
    );

    // Render Form Column
    const renderForm = () => (
        <Box
            sx={{
                width: isMobile
                    ? "100%"
                    : { xs: "100%", md: layout === "form_only" ? "100%" : "50%" },
                p: { xs: 2.5, sm: 3, md: 4 },
                display: "flex",
                flexDirection: "column",
                justifyContent: "safe center",
                position: "relative",
                backgroundColor: "#FFFFFF",
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
            }}
        >
            {/* Close Button in corner */}
            <IconButton
                onClick={onClose}
                size="small"
                aria-label="Close promotion modal"
                sx={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    color: "#555",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #e0e0e0",
                    transition: "all 0.2s ease",
                    "&:hover": {
                        backgroundColor: "#eeeeee",
                        color: "#000",
                        transform: "rotate(90deg)",
                    },
                }}
            >
                <CloseIcon fontSize="small" />
            </IconButton>

            {!isSubmitted ? (
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
                    {/* Offer Title */}
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 800,
                            color: primaryColor || "#8F0032",
                            fontSize: { xs: "1.5rem", md: "1.9rem" },
                            lineHeight: 1.25,
                            mb: 1.5,
                            pr: 3,
                            fontFamily: "'Segoe UI', Roboto, sans-serif",
                            letterSpacing: "-0.5px",
                        }}
                    >
                        {config?.content?.offerTitle || "Ladies Week is Here!"}
                    </Typography>

                    {/* Offer Description */}
                    <Typography
                        variant="body1"
                        sx={{
                            color: "#5A5A5A",
                            fontSize: { xs: "0.9rem", md: "0.95rem" },
                            lineHeight: 1.55,
                            mb: 3,
                        }}
                    >
                        {config?.content?.offerDescription ||
                            "Spin the wheel & unlock your exclusive discount — up to 40% OFF! on Ladies Products."}
                    </Typography>

                    {/* Full Name Input */}
                    <Box sx={{ mb: 2 }}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder={
                                config?.content?.namePlaceholder || "Enter your name"
                            }
                            value={fullName}
                            onChange={(e) => {
                                setFullName(e.target.value);
                                if (nameError) setNameError("");
                            }}
                            error={Boolean(nameError)}
                            helperText={nameError}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 1.5,
                                    backgroundColor: "#FAFAFA",
                                    "&:hover fieldset": {
                                        borderColor: primaryColor,
                                    },
                                    "&.Mui-focused fieldset": {
                                        borderColor: primaryColor,
                                    },
                                },
                            }}
                        />
                    </Box>

                    {/* Contact Method Input */}
                    <Box sx={{ mb: 2.5 }}>
                        {contactMethod === "phone" ? (
                            <Box sx={{ width: "100%" }}>
                                <InputPhoneNumber
                                    defaultCountry={config?.content?.defaultCountry || "lk"}
                                    value={phoneNumber}
                                    onChange={(phone) => {
                                        setPhoneNumber(phone);
                                        if (contactError) setContactError("");
                                    }}
                                    error={contactError}
                                />
                            </Box>
                        ) : (
                            <TextField
                                fullWidth
                                size="small"
                                type="email"
                                placeholder="Enter your email address"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (contactError) setContactError("");
                                }}
                                error={Boolean(contactError)}
                                helperText={contactError}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: 1.5,
                                        backgroundColor: "#FAFAFA",
                                        "&:hover fieldset": {
                                            borderColor: primaryColor,
                                        },
                                        "&.Mui-focused fieldset": {
                                            borderColor: primaryColor,
                                        },
                                    },
                                }}
                            />
                        )}
                    </Box>

                    {/* CTA Submit Button */}
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{
                            backgroundColor: primaryColor,
                            color: "#FFFFFF",
                            py: 1.4,
                            borderRadius: 1.5,
                            fontSize: "1.05rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                            boxShadow: `0 6px 20px ${primaryColor}4D`,
                            transition: "all 0.25s ease",
                            "&:hover": {
                                backgroundColor: primaryColor,
                                opacity: 0.92,
                                transform: "translateY(-2px)",
                                boxShadow: `0 8px 24px ${primaryColor}66`,
                            },
                            "&:active": {
                                transform: "translateY(0)",
                            },
                        }}
                    >
                        {config?.content?.ctaButtonText || "Spin Now"}
                    </Button>

                    {/* Disclaimer / Footer */}
                    {config?.content?.disclaimerText && (
                        <Typography
                            variant="caption"
                            sx={{
                                display: "block",
                                textAlign: "center",
                                color: "#8E8E93",
                                fontSize: "0.78rem",
                                mt: 2.2,
                                lineHeight: 1.4,
                            }}
                        >
                            {config.content.disclaimerText}
                        </Typography>
                    )}
                </Box>
            ) : (
                /* Celebration / Coupon Reveal State */
                <Box
                    sx={{
                        textAlign: "center",
                        py: 3,
                        px: 1,
                        animation: "fadeIn 0.5s ease",
                    }}
                >
                    <CheckCircleOutlineIcon
                        sx={{ fontSize: 64, color: primaryColor, mb: 1.5 }}
                    />
                    <Typography
                        variant="h5"
                        fontWeight={800}
                        color="#212121"
                        sx={{ mb: 1 }}
                    >
                        Congratulations, {fullName || "Shopper"}!
                    </Typography>
                    <Typography
                        variant="body2"
                        color="#666"
                        sx={{ mb: 3, px: 2 }}
                    >
                        Your exclusive promotion voucher is ready. Use this discount code
                        at checkout:
                    </Typography>

                    <Paper
                        elevation={0}
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1.5,
                            alignItems: "center",
                            justifyContent: "space-between",
                            p: 2,
                            border: `2px dashed ${primaryColor}`,
                            backgroundColor: `${primaryColor}0D`,
                            borderRadius: 2,
                            mb: 3,
                        }}
                    >
                        <Typography
                            variant="h5"
                            fontWeight={800}
                            letterSpacing={3}
                            color={primaryColor}
                        >
                            {couponCode}
                        </Typography>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={handleCopyCoupon}
                            startIcon={<ContentCopyIcon />}
                            sx={{
                                borderColor: primaryColor,
                                color: primaryColor,
                                textTransform: "none",
                                fontWeight: 600,
                                "&:hover": {
                                    backgroundColor: `${primaryColor}1A`,
                                    borderColor: primaryColor,
                                },
                            }}
                        >
                            {copied ? "Copied!" : "Copy"}
                        </Button>
                    </Paper>

                    <Button
                        variant="contained"
                        onClick={onClose}
                        sx={{
                            backgroundColor: primaryColor,
                            color: "#fff",
                            px: 4,
                            py: 1,
                            borderRadius: 1.5,
                            fontWeight: 700,
                            textTransform: "none",
                            "&:hover": {
                                backgroundColor: primaryColor,
                                opacity: 0.9,
                            },
                        }}
                    >
                        Start Shopping
                    </Button>
                </Box>
            )}
        </Box>
    );

    return (
        <Fade in={open} timeout={300}>
            <Box
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose?.();
                    }
                }}
                sx={
                    isPreview
                        ? {
                            position: "absolute",
                            inset: 0,
                            backgroundColor: "rgba(0, 0, 0, 0.65)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 100,
                            p: 2,
                            overflowY: "auto",
                        }
                        : {
                            position: "fixed",
                            inset: 0,
                            backgroundColor: "rgba(0, 0, 0, 0.72)",
                            backdropFilter: "blur(4px)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 1300,
                            p: { xs: 1.5, sm: 2 },
                            overflowY: "auto",
                        }
                }
            >
                <Card
                    elevation={24}
                    sx={{
                        width: "100%",
                        maxWidth:
                            layout === "form_only"
                                ? { xs: "340px", sm: "440px" }
                                : isMobile
                                    ? { xs: "360px", sm: "460px" }
                                    : { xs: "95%", sm: "750px", md: "850px" },
                        borderRadius: 3,
                        overflowY: isMobile ? "auto" : "hidden",
                        display: "flex",
                        flexDirection: isMobile
                            ? "column"
                            : {
                                xs: "column",
                                md:
                                    layout === "image_right"
                                        ? "row-reverse"
                                        : layout === "image_left"
                                            ? "row"
                                            : "column",
                            },
                        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)",
                        maxHeight: isPreview ? "98%" : "92vh",
                        ...(isMobile && { "& > *": { flexShrink: 0 } }),
                        backgroundColor: "#FFFFFF",
                    }}
                >
                    {/* Render according to order */}
                    {layout === "image_right" ? (
                        <>
                            {renderBanner()}
                            {renderForm()}
                        </>
                    ) : (
                        <>
                            {renderBanner()}
                            {renderForm()}
                        </>
                    )}
                </Card>
            </Box>
        </Fade>
    );
};

PromotionPopupModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    config: PropTypes.object.isRequired,
    selectedColorPalette: PropTypes.object,
    onSubmitLead: PropTypes.func,
    isPreview: PropTypes.bool,
    previewMode: PropTypes.oneOf(["desktop", "mobile"]),
};

export default PromotionPopupModal;
