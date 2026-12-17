import { memo, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
    Box,
    Button,
    ButtonGroup,
    Fade,
    IconButton,
    InputAdornment,
    Skeleton,
    Slider,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import AddPhotoAlternateOutlined from "@mui/icons-material/AddPhotoAlternateOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RoundedCornerIcon from "@mui/icons-material/RoundedCorner";
import RefreshIcon from "@mui/icons-material/Refresh";
import ImageService from "../../../service/ImageService.js";

const LOGO_IMAGE_INPUT_ID = "logo-image-input";
const MAX_RADIUS = 70; // 70px corresponds to a circle on a 140px square preview

const RADIUS_PRESETS = [
    { label: "Square", value: 0 },
    { label: "Small", value: 8 },
    { label: "Medium", value: 16 },
    { label: "Large", value: 24 },
    { label: "Circle", value: 70 },
];

const LogoSettingSkeleton = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <Skeleton variant="text" width="30%" height={24} />
        <Skeleton variant="rounded" width={140} height={140} sx={{ borderRadius: 2 }} />
        <Skeleton variant="text" width="40%" height={24} sx={{ mt: 1 }} />
        <Skeleton variant="rounded" height={44} />
        <Skeleton variant="rounded" height={36} />
    </Box>
);

const EmptyLogoBox = memo(({ theme, radius }) => (
    <Box
        sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            color: theme.palette.grey[400],
            gap: 1,
            borderRadius: `${radius}px`,
            transition: "border-radius 0.2s ease-in-out",
        }}
    >
        <AddPhotoAlternateOutlined sx={{ fontSize: 38 }} />
        <Typography variant="body2" color="textSecondary" align="center">
            Add your logo
        </Typography>
    </Box>
));

EmptyLogoBox.displayName = "EmptyLogoBox";

EmptyLogoBox.propTypes = {
    theme: PropTypes.object.isRequired,
    radius: PropTypes.number.isRequired,
};

const LogoPreview = memo(({ logoSettings, hovered, theme, onDelete, radius }) => {
    const logoData = logoSettings?.logo;
    const imageSrc = logoData?.file
        ? logoData.url
        : ImageService.getImage({
            name: logoData?.url,
            type: "logo",
        });

    return (
        <>
            <Box
                component="img"
                src={imageSrc}
                alt="Logo Preview"
                sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: `${radius}px`,
                    transition: "filter 0.2s ease, border-radius 0.2s ease-in-out",
                    filter: hovered ? "brightness(0.8)" : "brightness(1)",
                }}
            />

            <Fade in={hovered}>
                <IconButton
                    size="small"
                    sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        bgcolor: "rgba(255,255,255,0.85)",
                        "&:hover": {
                            bgcolor: theme.palette.error.light,
                        },
                        boxShadow: 1,
                    }}
                    onClick={onDelete}
                >
                    <DeleteOutlineIcon fontSize="small" color="error" />
                </IconButton>
            </Fade>
        </>
    );
});

LogoPreview.displayName = "LogoPreview";

LogoPreview.propTypes = {
    logoSettings: PropTypes.shape({
        logo: PropTypes.shape({
            file: PropTypes.any,
            url: PropTypes.string,
        }),
    }),
    hovered: PropTypes.bool.isRequired,
    theme: PropTypes.object.isRequired,
    onDelete: PropTypes.func.isRequired,
    radius: PropTypes.number.isRequired,
};

const LogoSettingSection = ({
    logoSettings = {},
    setLogoSettings,
    loading = false,
}) => {
    const theme = useTheme();
    const [hovered, setHovered] = useState(false);

    // Current corner radius (supports both logoRadius and radius)
    const currentRadius = Number(
        logoSettings?.logoRadius !== undefined
            ? logoSettings.logoRadius
            : logoSettings?.radius ?? 8
    );

    const safeRadius = Math.max(0, Math.min(MAX_RADIUS, isNaN(currentRadius) ? 8 : currentRadius));

    const containerSx = useMemo(
        () => ({
            border: 1,
            borderColor: theme.palette.primary.main,
            borderRadius: "10px",
            p: { xs: 2, sm: 3 },
            height: "100%",
            minHeight: "300px",
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
        }),
        [theme.palette.primary.main]
    );

    const logoBoxSx = useMemo(
        () => ({
            position: "relative",
            width: { xs: 120, sm: 140 },
            height: { xs: 120, sm: 140 },
            borderRadius: `${safeRadius}px`,
            bgcolor: logoSettings?.logo?.url
                ? "transparent"
                : theme.palette.grey[100],
            border: logoSettings?.logo?.url
                ? `2px solid ${theme.palette.grey[200]}`
                : `2px dashed ${theme.palette.primary.main}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "box-shadow 0.2s ease, border-radius 0.2s ease-in-out",
            boxShadow: hovered && logoSettings?.logo?.url ? 3 : 1,
            overflow: "hidden",
            "&:hover": {
                boxShadow: 4,
            },
        }),
        [
            hovered,
            logoSettings?.logo?.url,
            safeRadius,
            theme.palette.grey,
            theme.palette.primary.main,
        ]
    );

    const handleOpenFilePicker = () => {
        document.getElementById(LOGO_IMAGE_INPUT_ID)?.click();
    };

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            setLogoSettings((prev) => ({
                ...prev,
                logo: {
                    file,
                    url: event.target.result,
                },
            }));
        };
        reader.readAsDataURL(file);
    };

    const handleDeleteLogo = (e) => {
        e.stopPropagation();
        setLogoSettings((prev) => ({
            ...prev,
            logo: {
                file: null,
                url: null,
            },
        }));
    };

    const handleRadiusChange = (newVal) => {
        const parsed = Number(newVal);
        const clamped = Math.max(0, Math.min(MAX_RADIUS, isNaN(parsed) ? 0 : parsed));
        setLogoSettings((prev) => ({
            ...prev,
            logoRadius: clamped,
            radius: clamped,
        }));
    };

    const hasLogo = Boolean(logoSettings?.logo?.url);

    return (
        <Box sx={containerSx}>
            <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
            >
                <Typography variant="h6" fontWeight={700}>
                    Logo Settings
                </Typography>
            </Box>

            {loading ? (
                <LogoSettingSkeleton />
            ) : (
                <>
                    {/* Logo Upload Section */}
                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ mb: 1, fontWeight: 600, color: "text.primary" }}
                        >
                            Store Logo
                        </Typography>

                        <Box
                            sx={logoBoxSx}
                            onClick={handleOpenFilePicker}
                            onMouseEnter={() => setHovered(true)}
                            onMouseLeave={() => setHovered(false)}
                        >
                            <input
                                id={LOGO_IMAGE_INPUT_ID}
                                type="file"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={handleLogoChange}
                            />

                            {hasLogo ? (
                                <LogoPreview
                                    logoSettings={logoSettings}
                                    hovered={hovered}
                                    theme={theme}
                                    onDelete={handleDeleteLogo}
                                    radius={safeRadius}
                                />
                            ) : (
                                <EmptyLogoBox theme={theme} radius={safeRadius} />
                            )}
                        </Box>

                        <Typography
                            variant="caption"
                            sx={{ mt: 0.75, display: "block", color: "text.secondary" }}
                        >
                            Click to upload your store logo (PNG, JPG, or SVG recommended).
                        </Typography>
                    </Box>

                    {/* Logo Radius Section */}
                    <Box
                        sx={{
                            p: { xs: 1.5, sm: 2 },
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1.5,
                                mb: 1.5,
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <RoundedCornerIcon
                                    fontSize="small"
                                    sx={{ color: theme.palette.primary.main }}
                                />
                                <Typography variant="subtitle2" fontWeight={600}>
                                    Corner Radius
                                </Typography>
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <TextField
                                    type="number"
                                    size="small"
                                    value={safeRadius}
                                    onChange={(e) => handleRadiusChange(e.target.value)}
                                    inputProps={{ min: 0, max: MAX_RADIUS }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                    px
                                                </Typography>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        width: 120,
                                        "& .MuiOutlinedInput-root": {
                                            height: 32,
                                            fontSize: "0.85rem",
                                            fontWeight: 600,
                                            bgcolor: "#FFFFFF",
                                            borderRadius: 1.5,
                                        },
                                    }}
                                />

                                {safeRadius !== 8 && (
                                    <Tooltip title="Reset to default (8px)">
                                        <IconButton
                                            size="small"
                                            onClick={() => handleRadiusChange(8)}
                                            sx={{ p: 0.5 }}
                                        >
                                            <RefreshIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                )}
                            </Box>
                        </Box>

                        {/* Presets Button Group */}
                        <Box sx={{ overflowX: "auto", maxWidth: "100%", mb: 2 }}>
                            <ButtonGroup
                                size="small"
                                variant="outlined"
                                fullWidth
                                sx={{
                                    "& .MuiButton-root": {
                                        textTransform: "none",
                                        fontSize: { xs: "0.72rem", sm: "0.78rem" },
                                        fontWeight: 600,
                                        px: { xs: 0.75, sm: 1.5 },
                                        py: 0.5,
                                        minWidth: 0,
                                        whiteSpace: "nowrap",
                                        borderColor: alpha(theme.palette.primary.main, 0.25),
                                    },
                                }}
                            >
                                {RADIUS_PRESETS.map((preset) => {
                                    const isSelected =
                                        preset.value === safeRadius ||
                                        (preset.label === "Circle" && safeRadius >= MAX_RADIUS);

                                    return (
                                        <Button
                                            key={preset.label}
                                            onClick={() => handleRadiusChange(preset.value)}
                                            sx={{
                                                bgcolor: isSelected
                                                    ? theme.palette.primary.main
                                                    : "#FFFFFF",
                                                color: isSelected
                                                    ? "#FFFFFF"
                                                    : theme.palette.text.primary,
                                                "&:hover": {
                                                    bgcolor: isSelected
                                                        ? theme.palette.primary.dark
                                                        : alpha(theme.palette.primary.main, 0.08),
                                                },
                                            }}
                                        >
                                            {preset.label}
                                        </Button>
                                    );
                                })}
                            </ButtonGroup>
                        </Box>

                        {/* Slider */}
                        <Box sx={{ px: 1 }}>
                            <Slider
                                value={safeRadius}
                                min={0}
                                max={MAX_RADIUS}
                                step={1}
                                onChange={(_, val) => handleRadiusChange(val)}
                                valueLabelDisplay="auto"
                                valueLabelFormat={(val) =>
                                    val >= MAX_RADIUS ? "Circle" : `${val}px`
                                }
                                marks={[
                                    { value: 0, label: "0px" },
                                    { value: 16, label: "16px" },
                                    { value: 35, label: "35px" },
                                    { value: MAX_RADIUS, label: "Circle" },
                                ]}
                                sx={{
                                    color: theme.palette.primary.main,
                                    "& .MuiSlider-thumb": {
                                        boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                                    },
                                    "& .MuiSlider-markLabel": {
                                        fontSize: "0.72rem",
                                    },
                                }}
                            />
                        </Box>
                    </Box>
                </>
            )}
        </Box>
    );
};

LogoSettingSection.propTypes = {
    logoSettings: PropTypes.shape({
        logo: PropTypes.shape({
            file: PropTypes.any,
            url: PropTypes.string,
        }),
        shopName: PropTypes.string,
        logoRadius: PropTypes.number,
        radius: PropTypes.number,
    }),
    setLogoSettings: PropTypes.func.isRequired,
    loading: PropTypes.bool,
};

export default LogoSettingSection;
