import { memo, useEffect, useMemo, useState } from "react";
import {
    alpha,
    Box,
    Button,
    Card,
    Chip,
    Grid,
    InputAdornment,
    Skeleton,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";
import { settingsSectionSx } from "./settingsStyles.js";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PropTypes from "prop-types";

const SKELETON_ITEMS = [1, 2, 3, 4];
const CUSTOM_PALETTE_ID = "custom";
const CUSTOM_PALETTE_NAME = "Custom Palette";

const DEFAULT_CUSTOM_COLORS = {
    primary: "#FF1111",
    secondary: "#F2DCDC",
    accent: "#000000",
    background: "#FFFFFF",
};

const CUSTOM_COLOR_FIELDS = [
    { key: "primary", label: "Primary", role: "Main Brand", step: "1" },
    { key: "secondary", label: "Secondary", role: "Secondary", step: "2" },
    { key: "accent", label: "Third", role: "Accent / Details", step: "3" },
    { key: "background", label: "Fourth", role: "Background / Base", step: "4" },
];

const isValidHex = (hex) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex);

const getContrastColor = (hexColor) => {
    if (!hexColor || typeof hexColor !== "string") return "#000000";
    let hex = hexColor.replace("#", "").trim();
    if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (hex.length !== 6) return "#000000";
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#000000";
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 135 ? "#0F172A" : "#FFFFFF";
};

const isCustomPalette = (palette) =>
    palette?.isCustom || String(palette?.id) === CUSTOM_PALETTE_ID;

const getPaletteValues = (palette) => {
    if (!palette) {
        return null;
    }

    return {
        primary: palette.primary || DEFAULT_CUSTOM_COLORS.primary,
        secondary: palette.secondary || palette.colors?.[1] || DEFAULT_CUSTOM_COLORS.secondary,
        accent: palette.accent || palette.colors?.[2] || DEFAULT_CUSTOM_COLORS.accent,
        background: palette.background || palette.colors?.[3] || DEFAULT_CUSTOM_COLORS.background,
    };
};

const buildCustomPalette = (colors) => ({
    id: CUSTOM_PALETTE_ID,
    name: CUSTOM_PALETTE_NAME,
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    background: colors.background,
    colors: [colors.primary, colors.secondary, colors.accent, colors.background],
    isCustom: true,
});

const PaletteCardSkeleton = ({ compact }) => (
    <Grid item xs={12} sm={6} md={compact ? 6 : 3}>
        <Card sx={{ p: 2 }}>
            <Skeleton variant="text" width="60%" height={28} />

            <Box sx={{ display: "flex", gap: 1, my: 1 }}>
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="circular" width={24} height={24} />
            </Box>

            <Skeleton variant="text" width="80%" height={20} />
        </Card>
    </Grid>
);

PaletteCardSkeleton.propTypes = {
    compact: PropTypes.bool,
};

const PaletteCard = memo(
    ({ palette, isSelected, onSelect, cardSx, colorBorderColor, compact }) => (
        <Grid item xs={12} sm={6} md={compact ? 6 : 3}>
            <Card component="button" type="button" aria-pressed={isSelected} sx={cardSx(isSelected)} onClick={() => onSelect(palette)}>
                <Box sx={{ p: compact ? 1.25 : 2 }}>
                    <Typography
                        variant="subtitle2"
                        sx={{ mb: 1, fontWeight: 600 }}
                    >
                        {palette.name}
                    </Typography>

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1 }}>
                        {(palette.colors || []).map((color) => (
                            <Box
                                key={color}
                                sx={{
                                    width: 24,
                                    height: 24,
                                    backgroundColor: color,
                                    borderRadius: "50%",
                                    border: 1,
                                    borderColor: colorBorderColor,
                                }}
                            />
                        ))}
                    </Box>

                    <Typography variant="caption" color="text.secondary">
                        Primary: {palette.primary}
                    </Typography>
                </Box>
            </Card>
        </Grid>
    )
);

PaletteCard.propTypes = {
    palette: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        primary: PropTypes.string,
        colors: PropTypes.arrayOf(PropTypes.string),
    }).isRequired,
    isSelected: PropTypes.bool.isRequired,
    onSelect: PropTypes.func.isRequired,
    cardSx: PropTypes.func.isRequired,
    colorBorderColor: PropTypes.string,
    compact: PropTypes.bool,
};

PaletteCard.displayName = "PaletteCard";

const CustomColorItem = memo(({ field, color, onChange, compact }) => {
    const theme = useTheme();
    const [hexInput, setHexInput] = useState(color);

    useEffect(() => {
        setHexInput(color);
    }, [color]);

    const handlePickerChange = (e) => {
        const val = e.target.value.toUpperCase();
        setHexInput(val);
        onChange(field.key, val);
    };

    const handleTextChange = (e) => {
        const val = e.target.value;
        setHexInput(val);
        const normalized = val.startsWith("#") ? val : `#${val}`;
        if (isValidHex(normalized)) {
            onChange(field.key, normalized.toUpperCase());
        }
    };

    const handleBlur = () => {
        const formatted = hexInput.startsWith("#") ? hexInput : `#${hexInput}`;
        if (isValidHex(formatted)) {
            setHexInput(formatted.toUpperCase());
            onChange(field.key, formatted.toUpperCase());
        } else {
            setHexInput(color);
        }
    };

    const pickerValue =
        isValidHex(color) && color.length === 7
            ? color
            : color && color.length === 4
            ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`
            : DEFAULT_CUSTOM_COLORS[field.key] || "#000000";

    return (
        <Grid item xs={12} sm={6} md={compact ? 6 : 3}>
            <Box
                sx={{
                    height: "100%",
                    p: compact ? 1.25 : 1.75,
                    borderRadius: "10px",
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "divider",
                    transition: "all 0.2s ease",
                    "&:hover": {
                        borderColor: theme.palette.primary.main,
                        boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                    },
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 1.25,
                    }}
                >
                    <Box>
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, lineHeight: 1.2, color: "text.primary" }}
                        >
                            {field.label}
                        </Typography>
                        <Typography
                            variant="caption"
                            sx={{ color: "text.secondary", fontSize: "0.72rem" }}
                        >
                            {field.role}
                        </Typography>
                    </Box>

                    <Tooltip title={`Pick ${field.label} color`} arrow>
                        <Box
                            component="label"
                            sx={{
                                position: "relative",
                                flexShrink: 0,
                                width: 32,
                                height: 32,
                                borderRadius: "50%",
                                backgroundColor: color,
                                border: "2px solid #FFFFFF",
                                boxShadow: "0 0 0 1px rgba(0,0,0,0.18), 0 2px 5px rgba(0,0,0,0.12)",
                                cursor: "pointer",
                                transition: "transform 0.15s ease",
                                "&:hover": {
                                    transform: "scale(1.12)",
                                },
                            }}
                        >
                            <input
                                type="color"
                                value={pickerValue}
                                onChange={handlePickerChange}
                                style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }}
                                aria-label={`${field.label} color picker`}
                            />
                        </Box>
                    </Tooltip>
                </Box>

                <TextField
                    size="small"
                    fullWidth
                    value={hexInput}
                    onChange={handleTextChange}
                    onBlur={handleBlur}
                    placeholder="#000000"
                    inputProps={{
                        spellCheck: "false",
                        "aria-label": `${field.label} hex color`,
                        style: {
                            fontFamily: "monospace",
                            fontSize: "0.82rem",
                            fontWeight: 600,
                            padding: "6px 8px",
                            letterSpacing: "0.5px",
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start" sx={{ mr: 0.5 }}>
                                <Box
                                    sx={{
                                        width: 14,
                                        height: 14,
                                        borderRadius: "3px",
                                        backgroundColor: color,
                                        border: "1px solid rgba(0,0,0,0.2)",
                                        flexShrink: 0,
                                    }}
                                />
                            </InputAdornment>
                        ),
                    }}
                    sx={{
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "7px",
                            backgroundColor:
                                theme.palette.mode === "dark"
                                    ? "rgba(255,255,255,0.04)"
                                    : "grey.50",
                            "&:hover fieldset": {
                                borderColor: "divider",
                            },
                            "&.Mui-focused fieldset": {
                                borderColor: theme.palette.primary.main,
                            },
                        },
                    }}
                />
            </Box>
        </Grid>
    );
});

CustomColorItem.propTypes = {
    field: PropTypes.shape({
        key: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        role: PropTypes.string.isRequired,
        step: PropTypes.string,
    }).isRequired,
    color: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    compact: PropTypes.bool,
};

CustomColorItem.displayName = "CustomColorItem";

const CustomPaletteSection = memo(
    ({
         customPaletteValues,
         isSelected,
         onColorChange,
         onSelect,
         compact,
     }) => {
        return (
            <Card
                elevation={0}
                sx={{
                    mt: compact ? 2 : 3,
                    p: compact ? 1.5 : { xs: 2, sm: 2.5 },
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: isSelected ? "primary.main" : "divider",
                    bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                            ? "rgba(255, 255, 255, 0.02)"
                            : "rgba(0, 0, 0, 0.015)",
                    transition: "all 0.25s ease",
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: { xs: "flex-start", sm: "center" },
                        justifyContent: "space-between",
                        flexDirection: { xs: "column", sm: "row" },
                        gap: 1.5,
                        mb: compact ? 1.5 : 2.5,
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                width: 38,
                                height: 38,
                                borderRadius: "10px",
                                bgcolor: (theme) =>
                                    isSelected
                                        ? alpha(theme.palette.primary.main, 0.12)
                                        : alpha(theme.palette.text.primary, 0.05),
                                color: isSelected ? "primary.main" : "text.secondary",
                                transition: "all 0.2s ease",
                            }}
                        >
                            <PaletteOutlinedIcon sx={{ fontSize: 22 }} />
                        </Box>
                        <Box>
                            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                                    Custom Palette
                                </Typography>
                                {isSelected && (
                                    <Chip
                                        label="In Use"
                                        size="small"
                                        color="primary"
                                        sx={{
                                            height: 20,
                                            fontSize: "0.7rem",
                                            fontWeight: 700,
                                            letterSpacing: "0.02em",
                                        }}
                                    />
                                )}
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3, fontSize: "0.85rem" }}>
                                Choose four colors for your storefront.
                            </Typography>
                        </Box>
                    </Box>

                    <Button
                        variant={isSelected ? "contained" : "outlined"}
                        color="primary"
                        onClick={onSelect}
                        startIcon={isSelected ? <CheckCircleOutlineIcon sx={{ fontSize: 18 }} /> : null}
                        sx={{
                            alignSelf: { xs: "stretch", sm: "center" },
                            minWidth: compact ? 110 : 140,
                            height: 36,
                            fontWeight: 600,
                            textTransform: "none",
                            borderRadius: "8px",
                            boxShadow: isSelected ? "0 2px 8px rgba(0,0,0,0.12)" : "none",
                        }}
                    >
                        {isSelected ? "Active" : "Use Custom"}
                    </Button>
                </Box>

                <Grid container spacing={compact ? 1.5 : 2} alignItems="stretch">
                    {CUSTOM_COLOR_FIELDS.map((field) => (
                        <CustomColorItem
                            key={field.key}
                            field={field}
                            color={customPaletteValues[field.key] || DEFAULT_CUSTOM_COLORS[field.key]}
                            onChange={onColorChange}
                            compact={compact}
                        />
                    ))}
                </Grid>

                <Box sx={{ mt: compact ? 1.5 : 2.5 }}>
                    <Typography
                        variant="caption"
                        sx={{
                            display: "block",
                            mb: 0.75,
                            fontWeight: 600,
                            color: "text.secondary",
                            letterSpacing: "0.03em",
                            textTransform: "uppercase",
                            fontSize: "0.68rem",
                        }}
                    >
                        Palette Preview (Click to apply)
                    </Typography>
                    <Box
                        component="button"
                        type="button"
                        onClick={onSelect}
                        sx={{
                            display: "grid",
                            width: "100%",
                            p: 0,
                            gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(4, minmax(0, 1fr))" },
                            borderRadius: "8px",
                            overflow: "hidden",
                            border: "1px solid",
                            borderColor: isSelected ? "primary.main" : "divider",
                            boxShadow: isSelected ? 1 : 0,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            "&:hover": {
                                boxShadow: 2,
                                transform: "translateY(-1px)",
                            },
                        }}
                    >
                        {CUSTOM_COLOR_FIELDS.map((field) => {
                            const color = customPaletteValues[field.key] || DEFAULT_CUSTOM_COLORS[field.key];
                            const textColor = getContrastColor(color);
                            return (
                                <Box
                                    key={field.key}
                                    sx={{
                                        minWidth: 0,
                                        minHeight: 44,
                                        backgroundColor: color,
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        px: 1,
                                        py: 0.5,
                                        transition: "background-color 0.2s ease",
                                    }}
                                >
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: textColor,
                                            fontWeight: 700,
                                            fontSize: "0.72rem",
                                            lineHeight: 1.1,
                                            opacity: 0.9,
                                            textAlign: "center",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                            width: "100%",
                                        }}
                                    >
                                        {field.label}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: textColor,
                                            fontFamily: "monospace",
                                            fontSize: "0.68rem",
                                            fontWeight: 600,
                                            opacity: 0.8,
                                            textAlign: "center",
                                        }}
                                    >
                                        {color}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            </Card>
        );
    }
);

CustomPaletteSection.propTypes = {
    customPaletteValues: PropTypes.object.isRequired,
    isSelected: PropTypes.bool.isRequired,
    onColorChange: PropTypes.func.isRequired,
    onSelect: PropTypes.func.isRequired,
    compact: PropTypes.bool,
};

CustomPaletteSection.displayName = "CustomPaletteSection";

function ColorPaletteSelector({
    colorPalettes = [],
    selectedColorPalette,
    onColorPaletteSelect,
    title = "Select Color Palette",
    loading = false,
    allowCustomPalette = true,
    compact = false,
}) {
    const theme = useTheme();
    const [customPaletteValues, setCustomPaletteValues] = useState(
        () =>
            getPaletteValues(
                isCustomPalette(selectedColorPalette)
                    ? selectedColorPalette
                    : colorPalettes[0]
            ) || DEFAULT_CUSTOM_COLORS
    );

    useEffect(() => {
        if (!loading && colorPalettes.length > 0) {
            const isPresetValid = colorPalettes.some(
                (p) => String(p.id) === String(selectedColorPalette?.id)
            );
            const isCustom = isCustomPalette(selectedColorPalette);
            if (!selectedColorPalette || (!isPresetValid && !isCustom)) {
                onColorPaletteSelect(colorPalettes[0]);
            }
        }
    }, [loading, selectedColorPalette, colorPalettes, onColorPaletteSelect]);

    useEffect(() => {
        if (isCustomPalette(selectedColorPalette)) {
            setCustomPaletteValues(getPaletteValues(selectedColorPalette));
        } else if (colorPalettes.length > 0) {
            setCustomPaletteValues(
                getPaletteValues(selectedColorPalette) || getPaletteValues(colorPalettes[0])
            );
        }
    }, [selectedColorPalette, colorPalettes]);

    const customPalette = useMemo(
        () => buildCustomPalette(customPaletteValues),
        [customPaletteValues]
    );

    const cardSx = useMemo(
        () => (isSelected) => ({
            cursor: "pointer",
            width: "100%",
            height: "100%",
            p: 0,
            textAlign: "left",
            border: 2,
            borderColor: isSelected
                ? theme.palette.primary.main
                : theme.palette.divider,
            transition: "all 0.3s ease",
            "&:hover": {
                boxShadow: theme.shadows[4],
                transform: "translateY(-2px)",
            },
        }),
        [theme.palette.primary.main, theme.palette.divider, theme.shadows]
    );

    const colorBorderColor = theme.palette.divider;
    const customPaletteSelected = isCustomPalette(selectedColorPalette);

    const handlePresetSelect = (palette) => {
        onColorPaletteSelect(palette);
    };

    const handleCustomSelect = () => {
        onColorPaletteSelect(customPalette);
    };

    const handleCustomColorChange = (colorKey, value) => {
        const nextValues = {
            ...customPaletteValues,
            [colorKey]: value,
        };

        setCustomPaletteValues(nextValues);
        onColorPaletteSelect(buildCustomPalette(nextValues));
    };

    return (
        <Box sx={settingsSectionSx}>
            <Typography variant="h6" fontWeight={700} mb={2}>
                {title}
            </Typography>

            {loading ? (
                <Grid container spacing={2}>
                    {SKELETON_ITEMS.map((item) => (
                        <PaletteCardSkeleton key={item} compact={compact} />
                    ))}
                </Grid>
            ) : colorPalettes.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                        No color palettes available
                    </Typography>
                </Box>
            ) : (
                <Grid container spacing={2}>
                    {colorPalettes.map((palette) => (
                        <PaletteCard
                            key={palette.id}
                            palette={palette}
                            isSelected={
                                !customPaletteSelected &&
                                selectedColorPalette?.id === palette.id
                            }
                            onSelect={handlePresetSelect}
                            cardSx={cardSx}
                            colorBorderColor={colorBorderColor}
                            compact={compact}
                        />
                    ))}
                </Grid>
            )}

            {!loading && allowCustomPalette && (
                <CustomPaletteSection
                    customPaletteValues={customPaletteValues}
                    isSelected={customPaletteSelected}
                    onColorChange={handleCustomColorChange}
                    onSelect={handleCustomSelect}
                    compact={compact}
                />
            )}
        </Box>
    );
}

ColorPaletteSelector.propTypes = {
    colorPalettes: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
                .isRequired,
            name: PropTypes.string.isRequired,
            primary: PropTypes.string.isRequired,
            secondary: PropTypes.string,
            accent: PropTypes.string,
            background: PropTypes.string,
            colors: PropTypes.arrayOf(PropTypes.string),
        })
    ),
    selectedColorPalette: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        primary: PropTypes.string,
        secondary: PropTypes.string,
        accent: PropTypes.string,
        background: PropTypes.string,
        colors: PropTypes.arrayOf(PropTypes.string),
        isCustom: PropTypes.bool,
    }),
    onColorPaletteSelect: PropTypes.func.isRequired,
    title: PropTypes.string,
    loading: PropTypes.bool,
    allowCustomPalette: PropTypes.bool,
    compact: PropTypes.bool,
};

export default ColorPaletteSelector;
