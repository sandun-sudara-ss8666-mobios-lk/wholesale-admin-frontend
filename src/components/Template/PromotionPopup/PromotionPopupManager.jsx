import { useContext, useState } from "react";
import { StorefrontDeviceContext } from "../ThemeCustomization/StorefrontDeviceContext.js";
import PropTypes from "prop-types";
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    FormControl,
    FormControlLabel,
    FormLabel,
    Grid,
    IconButton,
    MenuItem,
    Paper,
    Radio,
    RadioGroup,
    Select,
    Stack,
    Tab,
    Tabs,
    TextField,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    CloudUpload,
    Delete,
    DesktopWindows,
    Layers,
    PhoneIphone,
    Refresh,
    TouchApp,
    ViewColumn,
    Visibility,
} from "@mui/icons-material";
import PromotionPopupModal from "./PromotionPopupModal.jsx";
import PromotionFloatingTrigger from "./PromotionFloatingTrigger.jsx";
import {
    DEFAULT_BANNER_IMAGE_SVG,
    DEFAULT_FLOATING_ICON_SVG,
    POPULAR_COUNTRIES,
    createDefaultPromotionConfig,
} from "./promotionPopupDefaults.js";
import { showAlterToast } from "../../../utils/swalHelper.js";

export const PromotionPopupManager = ({
    config = createDefaultPromotionConfig(),
    onChange,
    selectedColorPalette,
    isEditMode = false,
}) => {
    const primaryColor = selectedColorPalette?.primary || "#E91E63";
    const theme = useTheme();
    const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

    // Tab state for settings controls
    const [currentTab, setCurrentTab] = useState(0);

    // Live preview states
    const storefrontDevice = useContext(StorefrontDeviceContext);
    const [localDevice, setPreviewDevice] = useState("desktop");
    const previewDevice = storefrontDevice ?? localDevice;
    const [previewMode, setPreviewMode] = useState("modal"); // "modal" | "floating"
    const [modalOpenInPreview, setModalOpenInPreview] = useState(true);

    const handleConfigChange = (section, field, value) => {
        if (!section) {
            onChange?.({
                ...config,
                [field]: value,
            });
            return;
        }

        onChange?.({
            ...config,
            [section]: {
                ...config[section],
                [field]: value,
            },
        });
    };

    // Banner image file upload
    const handleBannerFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            showAlterToast({
                icon: "warning",
                title: "Image size exceeds 2MB limit. Please select a smaller image.",
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            onChange?.({
                ...config,
                bannerImage: {
                    file,
                    preview: reader.result,
                    url: "",
                    name: file.name,
                },
            });
        };
        reader.readAsDataURL(file);
    };

    const handleBannerDelete = () => {
        onChange?.({
            ...config,
            bannerImage: {
                file: null,
                preview: DEFAULT_BANNER_IMAGE_SVG,
                url: "",
                name: "default_banner.svg",
            },
        });
    };

    // Floating icon file upload
    const handleFloatingIconFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 1 * 1024 * 1024) {
            showAlterToast({
                icon: "warning",
                title: "Icon size exceeds 1MB limit.",
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            onChange?.({
                ...config,
                floatingIcon: {
                    ...config.floatingIcon,
                    file,
                    preview: reader.result,
                    url: "",
                    name: file.name,
                },
            });
        };
        reader.readAsDataURL(file);
    };

    const handleFloatingIconDelete = () => {
        onChange?.({
            ...config,
            floatingIcon: {
                ...config.floatingIcon,
                file: null,
                preview: DEFAULT_FLOATING_ICON_SVG,
                url: "",
                name: "default_badge.svg",
            },
        });
    };

    const handleResetDefaults = () => {
        onChange?.(createDefaultPromotionConfig());
        showAlterToast({
            icon: "info",
            title: "Reset to default promotional configuration",
        });
    };

    return (
        <Box sx={{ width: "100%", height: "100%", p: storefrontDevice ? 0 : { xs: 1, md: 2 } }}>
            {/* Header / Actions Bar: Displayed only in Edit Mode */}
            {isEditMode && (
                <Paper
                    elevation={0}
                    sx={{
                        p: 2,
                        mb: 2.5,
                        borderRadius: 2,
                        border: "1px solid #E0E0E0",
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        backgroundColor: "#FFFFFF",
                    }}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                            <Typography variant="h6" fontWeight={700} color="#212121">
                                Discount &amp; Promotion Popup Manager
                            </Typography>
                            <Chip
                                label="Live Template"
                                size="small"
                                sx={{
                                    backgroundColor: `${primaryColor}1A`,
                                    color: primaryColor,
                                    fontWeight: 700,
                                }}
                            />
                        </Box>
                        <Typography variant="body2" color="#666">
                            Configure promotional modal popup, banner layouts, contact leads,
                            and storefront floating triggers.
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Button
                            variant="outlined"
                            startIcon={<Refresh />}
                            onClick={handleResetDefaults}
                            size="small"
                            sx={{
                                color: "#666",
                                borderColor: "#DDD",
                                textTransform: "none",
                                borderRadius: 1.5,
                                "&:hover": { borderColor: "#999", backgroundColor: "#F9F9F9" },
                            }}
                        >
                            Reset Defaults
                        </Button>
                    </Stack>
                </Paper>
            )}

            {/* 2-Column Split: Controls Pane (Left, when edit mode) & Live Preview Pane (Right/Full) */}
            <Grid container spacing={2.5}>
                {/* LEFT: Controls Panel (Rendered only when isEditMode is true) */}
                {isEditMode && (
                    <Grid item xs={12} lg={5} xl={4.5}>
                        <Card
                            elevation={0}
                            sx={{
                                borderRadius: 2.5,
                                border: "1px solid #E0E0E0",
                                backgroundColor: "#FFFFFF",
                                overflow: "hidden",
                            }}
                        >
                            {/* Control Tabs */}
                            <Tabs
                                value={currentTab}
                                onChange={(e, val) => setCurrentTab(val)}
                                variant={isSmDown ? "scrollable" : "fullWidth"}
                                scrollButtons="auto"
                                allowScrollButtonsMobile
                                sx={{
                                    borderBottom: "1px solid #EEE",
                                    "& .MuiTab-root": {
                                        textTransform: "none",
                                        fontWeight: 600,
                                        fontSize: "0.875rem",
                                        py: 1.5,
                                    },
                                    "& .Mui-selected": {
                                        color: primaryColor,
                                    },
                                    "& .MuiTabs-indicator": {
                                        backgroundColor: primaryColor,
                                        height: 3,
                                    },
                                }}
                            >
                                <Tab icon={<ViewColumn fontSize="small" />} iconPosition="start" label="Layout & Media" />
                                <Tab icon={<TouchApp fontSize="small" />} iconPosition="start" label="Trigger Icon" />
                                <Tab icon={<Layers fontSize="small" />} iconPosition="start" label="Form & Content" />
                            </Tabs>

                            <CardContent sx={{ p: { xs: 1.5, sm: 2.5 }, maxHeight: { lg: "calc(100vh - 200px)" }, overflowY: { lg: "auto" } }}>
                                {/* TAB 0: Layout & Media Controls */}
                                {currentTab === 0 && (
                                    <Stack spacing={3}>
                                        {/* Modal Layout Radio Group */}
                                        <FormControl component="fieldset">
                                            <FormLabel
                                                component="legend"
                                                sx={{ fontWeight: 700, color: "#212121", mb: 1, fontSize: "0.95rem" }}
                                            >
                                                1. Select Modal Layout
                                            </FormLabel>
                                            <RadioGroup
                                                value={config?.layout || "image_left"}
                                                onChange={(e) => handleConfigChange(null, "layout", e.target.value)}
                                            >
                                                <FormControlLabel
                                                    value="image_left"
                                                    control={<Radio sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                                                    label="Image Left, Form Right (Default 2-Column)"
                                                />
                                                <FormControlLabel
                                                    value="image_right"
                                                    control={<Radio sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                                                    label="Image Right, Form Left"
                                                />
                                                <FormControlLabel
                                                    value="form_only"
                                                    control={<Radio sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                                                    label="Form Only (Centered Single-Column Card)"
                                                />
                                            </RadioGroup>
                                        </FormControl>

                                        <Divider />

                                        {/* Promotional Banner Image Controls */}
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={700} color="#212121" sx={{ mb: 1 }}>
                                                2. Promotional Banner Graphic
                                            </Typography>
                                            <Typography variant="body2" color="#666" sx={{ mb: 2 }}>
                                                Upload a promotional graphic banner (e.g. Spin &amp; Win wheel, 40% OFF flyer) or provide an image URL.
                                            </Typography>

                                            {/* Banner Image Preview Card */}
                                            <Box
                                                sx={{
                                                    width: "100%",
                                                    height: 180,
                                                    borderRadius: 2,
                                                    overflow: "hidden",
                                                    border: "2px dashed #CCC",
                                                    position: "relative",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    backgroundColor: "transparent",
                                                    mb: 2,
                                                }}
                                            >
                                                <Box
                                                    component="img"
                                                    src={
                                                        config?.bannerImage?.preview ||
                                                        config?.bannerImage?.url ||
                                                        DEFAULT_BANNER_IMAGE_SVG
                                                    }
                                                    alt="Banner preview"
                                                    sx={{
                                                        maxWidth: "100%",
                                                        maxHeight: "100%",
                                                        objectFit: "contain",
                                                    }}
                                                />
                                                <Tooltip title="Delete / Reset Banner">
                                                    <IconButton
                                                        onClick={handleBannerDelete}
                                                        size="small"
                                                        sx={{
                                                            position: "absolute",
                                                            top: 8,
                                                            right: 8,
                                                            backgroundColor: "rgba(255,255,255,0.85)",
                                                            color: "#D32F2F",
                                                            "&:hover": { backgroundColor: "#FFCDD2" },
                                                        }}
                                                    >
                                                        <Delete fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>

                                            {/* Upload / Fallback URL */}
                                            <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
                                                <Button
                                                    variant="outlined"
                                                    component="label"
                                                    startIcon={<CloudUpload />}
                                                    sx={{
                                                        flex: 1,
                                                        textTransform: "none",
                                                        borderColor: primaryColor,
                                                        color: primaryColor,
                                                        "&:hover": { backgroundColor: `${primaryColor}0D` },
                                                    }}
                                                >
                                                    Upload Image
                                                    <input
                                                        type="file"
                                                        hidden
                                                        accept="image/*"
                                                        onChange={handleBannerFileUpload}
                                                    />
                                                </Button>
                                            </Stack>

                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Or Enter Image URL Fallback"
                                                placeholder="https://example.com/banner.png"
                                                value={config?.bannerImage?.url || ""}
                                                onChange={(e) => {
                                                    const url = e.target.value;
                                                    onChange?.({
                                                        ...config,
                                                        bannerImage: {
                                                            ...config.bannerImage,
                                                            url,
                                                            preview: url || DEFAULT_BANNER_IMAGE_SVG,
                                                        },
                                                    });
                                                }}
                                            />
                                        </Box>
                                    </Stack>
                                )}

                                {/* TAB 1: Floating Trigger Icon Settings */}
                                {currentTab === 1 && (
                                    <Stack spacing={3}>
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={700} color="#212121" sx={{ mb: 1 }}>
                                                1. Custom Floating Promo Trigger Icon
                                            </Typography>
                                            <Typography variant="body2" color="#666" sx={{ mb: 2 }}>
                                                Displays as a fixed interactive badge on customer storefront pages (PNG/SVG/GIF).
                                            </Typography>

                                            {/* Trigger Icon Preview */}
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: { xs: "column", sm: "row" },
                                                    alignItems: { xs: "flex-start", sm: "center" },
                                                    gap: { xs: 2, sm: 3 },
                                                    p: 2,
                                                    backgroundColor: "#F9F9FB",
                                                    borderRadius: 2,
                                                    border: "1px solid #E8E8E8",
                                                    mb: 2,
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 70,
                                                        height: 70,
                                                        flexShrink: 0,
                                                        borderRadius: "50%",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        overflow: "hidden",
                                                        boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                                                    }}
                                                >
                                                    <Box
                                                        component="img"
                                                        src={
                                                            config?.floatingIcon?.preview ||
                                                            config?.floatingIcon?.url ||
                                                            DEFAULT_FLOATING_ICON_SVG
                                                        }
                                                        alt="Floating Icon Preview"
                                                        sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                                                    />
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Typography variant="body2" fontWeight={600} color="#212121">
                                                        Trigger Icon Preview
                                                    </Typography>
                                                    <Typography variant="caption" color="#777">
                                                        Recommended size: 64x64 or 128x128 px
                                                    </Typography>
                                                    <Box sx={{ mt: 1 }}>
                                                        <Button
                                                            variant="text"
                                                            color="error"
                                                            size="small"
                                                            onClick={handleFloatingIconDelete}
                                                            sx={{ p: 0, textTransform: "none", fontSize: "0.78rem" }}
                                                        >
                                                            Reset Default Badge
                                                        </Button>
                                                    </Box>
                                                </Box>
                                            </Box>

                                            {/* Upload Button */}
                                            <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
                                                <Button
                                                    variant="outlined"
                                                    component="label"
                                                    startIcon={<CloudUpload />}
                                                    sx={{
                                                        flex: 1,
                                                        textTransform: "none",
                                                        borderColor: primaryColor,
                                                        color: primaryColor,
                                                        "&:hover": { backgroundColor: `${primaryColor}0D` },
                                                    }}
                                                >
                                                    Upload Icon (PNG / SVG / GIF)
                                                    <input
                                                        type="file"
                                                        hidden
                                                        accept="image/*"
                                                        onChange={handleFloatingIconFileUpload}
                                                    />
                                                </Button>
                                            </Stack>

                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Or Custom Icon URL"
                                                placeholder="https://example.com/promo-icon.svg"
                                                value={config?.floatingIcon?.url || ""}
                                                onChange={(e) => {
                                                    const url = e.target.value;
                                                    onChange?.({
                                                        ...config,
                                                        floatingIcon: {
                                                            ...config.floatingIcon,
                                                            url,
                                                            preview: url || DEFAULT_FLOATING_ICON_SVG,
                                                        },
                                                    });
                                                }}
                                            />
                                        </Box>

                                        <Divider />

                                        {/* Position Selector Dropdown */}
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={700} color="#212121" sx={{ mb: 1 }}>
                                                2. Screen Position Selector
                                            </Typography>
                                            <FormControl fullWidth size="small">
                                                <Select
                                                    value={config?.floatingIcon?.position || "bottom-right"}
                                                    onChange={(e) =>
                                                        handleConfigChange("floatingIcon", "position", e.target.value)
                                                    }
                                                >
                                                    <MenuItem value="bottom-right">Bottom-Right (Default)</MenuItem>
                                                    <MenuItem value="bottom-left">Bottom-Left</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Box>
                                    </Stack>
                                )}

                                {/* TAB 2: Form & Content Customization */}
                                {currentTab === 2 && (
                                    <Stack spacing={2.5}>
                                        {/* Offer Title */}
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Offer Title"
                                            placeholder="e.g. Ladies Week is Here!"
                                            value={config?.content?.offerTitle || ""}
                                            onChange={(e) => handleConfigChange("content", "offerTitle", e.target.value)}
                                        />

                                        {/* Offer Description */}
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={3}
                                            size="small"
                                            label="Offer Description"
                                            placeholder="e.g. Spin the wheel & unlock your exclusive discount — up to 40% OFF!"
                                            value={config?.content?.offerDescription || ""}
                                            onChange={(e) =>
                                                handleConfigChange("content", "offerDescription", e.target.value)
                                            }
                                        />

                                        {/* Name Field Placeholder */}
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Name Field Placeholder"
                                            placeholder="Enter your name"
                                            value={config?.content?.namePlaceholder || ""}
                                            onChange={(e) =>
                                                handleConfigChange("content", "namePlaceholder", e.target.value)
                                            }
                                        />

                                        {/* Contact Method Toggle */}
                                        <Box sx={{ p: 2, backgroundColor: "#F9F9FB", borderRadius: 2, border: "1px solid #E8E8E8" }}>
                                            <Typography variant="subtitle2" fontWeight={700} color="#212121" sx={{ mb: 1 }}>
                                                Contact Method Toggle
                                            </Typography>
                                            <RadioGroup
                                                row
                                                value={config?.content?.contactMethod || "phone"}
                                                onChange={(e) =>
                                                    handleConfigChange("content", "contactMethod", e.target.value)
                                                }
                                            >
                                                <FormControlLabel
                                                    value="phone"
                                                    control={<Radio sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                                                    label="Phone Number"
                                                />
                                                <FormControlLabel
                                                    value="email"
                                                    control={<Radio sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                                                    label="Email Address"
                                                />
                                            </RadioGroup>

                                            {config?.content?.contactMethod === "phone" && (
                                                <Box sx={{ mt: 1.5 }}>
                                                    <Typography variant="caption" color="#666" sx={{ display: "block", mb: 0.5 }}>
                                                        Default Calling Country Code:
                                                    </Typography>
                                                    <Select
                                                        fullWidth
                                                        size="small"
                                                        value={config?.content?.defaultCountry || "lk"}
                                                        onChange={(e) =>
                                                            handleConfigChange("content", "defaultCountry", e.target.value)
                                                        }
                                                    >
                                                        {POPULAR_COUNTRIES.map((c) => (
                                                            <MenuItem key={c.code} value={c.code}>
                                                                {c.flag} {c.name} ({c.dialCode})
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </Box>
                                            )}
                                        </Box>

                                        {/* CTA Button Text */}
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="CTA Button Text"
                                            placeholder="e.g. Spin Now, GET OFFER, SEND MY CODE"
                                            value={config?.content?.ctaButtonText || ""}
                                            onChange={(e) =>
                                                handleConfigChange("content", "ctaButtonText", e.target.value)
                                            }
                                        />

                                        {/* Disclaimer / Footer Text */}
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Disclaimer / Footer Text"
                                            placeholder="e.g. By entering, you agree to receive updates and offers from our store."
                                            value={config?.content?.disclaimerText || ""}
                                            onChange={(e) =>
                                                handleConfigChange("content", "disclaimerText", e.target.value)
                                            }
                                        />
                                    </Stack>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                )}

                {/* RIGHT: Live Preview Canvas (Full width when !isEditMode) */}
                <Grid item xs={12} lg={isEditMode ? 7 : 12} xl={isEditMode ? 7.5 : 12}>
                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: 2.5,
                            border: "1px solid #E0E0E0",
                            backgroundColor: "#F4F6F8",
                            overflow: "hidden",
                            display: "flex",
                            flexDirection: "column",
                            height: "100%",
                            minHeight: storefrontDevice ? "100vh" : isEditMode ? 640 : "calc(100vh - 140px)",
                        }}
                    >
                        {/* Live Preview Toolbar */}
                        <Box
                            sx={{
                                p: 1.5,
                                px: { xs: 1.5, sm: 2.5 },
                                backgroundColor: "#FFFFFF",
                                borderBottom: "1px solid #E0E0E0",
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                            }}
                        >
                            <Box sx={{ display: storefrontDevice ? "none" : "flex", alignItems: "center", gap: 1.5 }}>
                                <Typography variant="subtitle2" fontWeight={700} color="#212121">
                                    Interactive Live Preview
                                </Typography>
                            </Box>

                            {/* Preview Controls */}
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                                {/* Mode Toggle */}
                                <Button
                                    size="small"
                                    variant={previewMode === "modal" ? "contained" : "outlined"}
                                    onClick={() => {
                                        setPreviewMode("modal");
                                        setModalOpenInPreview(true);
                                    }}
                                    sx={{
                                        textTransform: "none",
                                        borderRadius: 1.5,
                                        fontSize: "0.78rem",
                                        ...(previewMode === "modal"
                                            ? { backgroundColor: primaryColor, color: "#fff" }
                                            : { borderColor: "#ccc", color: "#666" }),
                                    }}
                                >
                                    Modal Card
                                </Button>
                                <Button
                                    size="small"
                                    variant={previewMode === "floating" ? "contained" : "outlined"}
                                    onClick={() => setPreviewMode("floating")}
                                    sx={{
                                        textTransform: "none",
                                        borderRadius: 1.5,
                                        fontSize: "0.78rem",
                                        ...(previewMode === "floating"
                                            ? { backgroundColor: primaryColor, color: "#fff" }
                                            : { borderColor: "#ccc", color: "#666" }),
                                    }}
                                >
                                    Floating Icon
                                </Button>

                                {!storefrontDevice && (
                                    <>
                                        <Divider orientation="vertical" flexItem sx={{ my: 0.5 }} />
                                        <Tooltip title="Desktop View">
                                            <IconButton
                                                size="small"
                                                onClick={() => setPreviewDevice("desktop")}
                                                color={previewDevice === "desktop" ? "primary" : "default"}
                                            >
                                                <DesktopWindows fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Mobile View">
                                            <IconButton
                                                size="small"
                                                onClick={() => setPreviewDevice("mobile")}
                                                color={previewDevice === "mobile" ? "primary" : "default"}
                                            >
                                                <PhoneIphone fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </>
                                )}
                            </Stack>
                        </Box>

                        {/* Preview Screen Viewport */}
                        <Box
                            sx={{
                                flex: 1,
                                p: storefrontDevice ? 0 : { xs: 2, md: 4 },
                                display: "flex",
                                alignItems: "center",
                                justifyContent: { xs: previewDevice === "mobile" ? "flex-start" : "center", sm: "center" },
                                position: "relative",
                                overflowX: "auto",
                                overflowY: "hidden",
                                background:
                                    "radial-gradient(circle at 50% 50%, #ECEFF1 0%, #CFD8DC 100%)",
                            }}
                        >
                            {/* Device Frame */}
                            <Box
                                sx={{
                                    width: previewDevice === "mobile" ? "375px" : "100%",
                                    height: previewDevice === "mobile" ? "640px" : "100%",
                                    flexShrink: previewDevice === "mobile" ? 0 : 1,
                                    maxWidth: previewDevice === "mobile" ? "375px" : isEditMode ? "100%" : "1080px",
                                    maxHeight: isEditMode ? "620px" : "700px",
                                    borderRadius: previewDevice === "mobile" ? 4 : 2,
                                    border:
                                        previewDevice === "mobile"
                                            ? "8px solid #2C3E50"
                                            : "1px solid #CFD8DC",
                                    backgroundColor: "#FFFFFF",
                                    position: "relative",
                                    boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
                                    overflow: "hidden",
                                    display: "flex",
                                    flexDirection: "column",
                                    ...(storefrontDevice && {
                                        width: "100%",
                                        maxWidth: "100%",
                                        height: "auto",
                                        minHeight: "calc(100vh - 56px)",
                                        maxHeight: "none",
                                        border: 0,
                                        borderRadius: 0,
                                    }),
                                }}
                            >
                                {/* Mock Storefront Header Bar */}
                                <Box
                                    sx={{
                                        px: 2,
                                        py: 1.2,
                                        backgroundColor: "#FAFAFA",
                                        borderBottom: "1px solid #EAEAEA",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <Typography variant="caption" fontWeight={700} color="#333">
                                        🏪 My Storefront Customer View
                                    </Typography>
                                </Box>

                                {/* Mock Storefront Content */}
                                <Box sx={{ flex: 1, p: 2.5, position: "relative", backgroundColor: "#FCFCFC" }}>
                                    <Typography variant="h6" fontWeight={700} color="#333" sx={{ mb: 1 }}>
                                        Summer Collections 2026
                                    </Typography>
                                    <Typography variant="body2" color="#777" sx={{ mb: 3 }}>
                                        Explore the newest arrivals in fashion, lifestyle, and home goods.
                                    </Typography>

                                    <Grid container spacing={2} sx={{ opacity: 0.6 }}>
                                        {[1, 2, 3, 4].map((i) => (
                                            <Grid item xs={6} sm={3} key={i}>
                                                <Box
                                                    sx={{
                                                        height: 90,
                                                        borderRadius: 1.5,
                                                        backgroundColor: "#E8ECEF",
                                                        mb: 1,
                                                    }}
                                                />
                                                <Box sx={{ height: 10, width: "70%", backgroundColor: "#CFD8DC", borderRadius: 1 }} />
                                            </Grid>
                                        ))}
                                    </Grid>

                                    {/* If Mode is Floating Trigger */}
                                    <PromotionFloatingTrigger
                                        config={config}
                                        onClick={() => {
                                            setModalOpenInPreview(true);
                                            setPreviewMode("modal");
                                        }}
                                        selectedColorPalette={selectedColorPalette}
                                        isPreview={true}
                                    />

                                    {/* If Mode is Modal View */}
                                    <PromotionPopupModal
                                        open={previewMode === "modal" && modalOpenInPreview}
                                        onClose={() => setModalOpenInPreview(false)}
                                        config={config}
                                        selectedColorPalette={selectedColorPalette}
                                        isPreview={true}
                                        previewMode={previewDevice}
                                        onSubmitLead={(lead) => {
                                            console.log("Mock lead submitted in live preview:", lead);
                                        }}
                                    />
                                </Box>

                                {!modalOpenInPreview && previewMode === "modal" && (
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            bottom: 16,
                                            left: "50%",
                                            transform: "translateX(-50%)",
                                            zIndex: 200,
                                        }}
                                    >
                                        <Button
                                            variant="contained"
                                            size="small"
                                            startIcon={<Visibility />}
                                            onClick={() => setModalOpenInPreview(true)}
                                            sx={{
                                                backgroundColor: primaryColor,
                                                color: "#fff",
                                                borderRadius: 2,
                                                textTransform: "none",
                                                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                                            }}
                                        >
                                            Re-open Modal Preview
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

PromotionPopupManager.propTypes = {
    config: PropTypes.object,
    onChange: PropTypes.func,
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool,
};

export default PromotionPopupManager;
