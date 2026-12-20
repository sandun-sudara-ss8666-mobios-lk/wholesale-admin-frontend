import { memo, useMemo } from "react";
import {
    Box,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Skeleton,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";
import { settingsSectionSx } from "./settingsStyles.js";
import AddIcon from "@mui/icons-material/Add";
import PropTypes from "prop-types";

const FONT_OPTIONS = [
    "Arial",
    "Helvetica",
    "Times New Roman",
    "Georgia",
    "Roboto",
    "Open Sans",
];

const STYLE_OPTIONS = ["Regular", "Bold", "Italic", "Bold Italic"];

const HEADER_CONFIG = [
    { type: "header1", title: "Header 1" },
    { type: "header2", title: "Header 2" },
    { type: "header3", title: "Header 3" },
];

const FONT_SIZE_INPUT_PROPS = { min: 8, max: 72 };
const CUSTOM_COLOR_FALLBACK = "#000000";
const SELECTED_COLOR_BORDER = "#5cb3cb";

const MENU_PAPER_SX = {
    maxHeight: 200,
    overflow: "auto",
    marginTop: 1,
    "& .MuiMenuItem-root": { fontSize: "0.875rem" },
};

const MENU_LIST_SX = { padding: 0 };

const isHexColor = (color) => /^#[0-9a-f]{6}$/i.test(String(color || ""));

const getColorInputValue = (color) =>
    isHexColor(color) ? color : CUSTOM_COLOR_FALLBACK;

const isSameColor = (firstColor, secondColor) =>
    String(firstColor || "").toLowerCase() ===
    String(secondColor || "").toLowerCase();

const FontHeaderSkeleton = () => (
    <Grid item xs={12}>
        <Skeleton variant="text" width="40%" height={28} sx={{ mb: 2 }} />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Skeleton variant="rounded" height={40} />
            <Skeleton variant="rounded" height={40} />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="rounded" width={80} height={40} />
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Skeleton variant="text" width={70} height={24} />
                <Skeleton variant="circular" width={22} height={22} />
                <Skeleton variant="circular" width={22} height={22} />
                <Skeleton variant="circular" width={22} height={22} />
                <Skeleton variant="circular" width={22} height={22} />
                <Skeleton variant="circular" width={22} height={22} />
            </Box>
        </Box>
    </Grid>
);

const FontColorPicker = memo(
    ({ headerType, selectedColor, colors, onFontChange }) => {
        const paletteColors = Array.isArray(colors) ? colors.filter(Boolean) : [];
        const selectedPresetColor = paletteColors.some((color) =>
            isSameColor(color, selectedColor)
        );
        const selectedCustomColor = Boolean(selectedColor) && !selectedPresetColor;
        const colorInputValue = getColorInputValue(selectedColor);
        const customColorLabel = selectedCustomColor
            ? colorInputValue.toUpperCase()
            : "Custom";

        const handleCustomColorChange = (event) => {
            onFontChange(headerType, "color", event.target.value);
        };

        return (
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap",
                    minHeight: 32,
                }}
            >
                <Typography variant="caption" sx={{ flex: "0 0 auto" }}>
                    Font color
                </Typography>

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                        maxWidth: "100%",
                    }}
                >
                    {paletteColors.map((color, index) => (
                        <Tooltip title={color} key={`${headerType}-${color}-${index}`}>
                            <Box
                                component="button"
                                type="button"
                                aria-label={`${headerType} ${color}`}
                                aria-pressed={isSameColor(selectedColor, color)}
                                onClick={() =>
                                    onFontChange(headerType, "color", color)
                                }
                                sx={{
                                    width: 26,
                                    height: 26,
                                    p: 0,
                                    backgroundColor: color,
                                    borderRadius: "50%",
                                    border: isSameColor(selectedColor, color)
                                        ? `3px solid ${SELECTED_COLOR_BORDER}`
                                        : "1px solid #ddd",
                                    cursor: "pointer",
                                    flex: "0 0 auto",
                                }}
                            />
                        </Tooltip>
                    ))}
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: 0,
                        flex: "0 0 auto",
                        border: 1,
                        borderColor: "primary.main",
                        borderRadius: 1,
                        px: 0.75,
                        py: 0.5,
                    }}
                >
                    <Tooltip
                        title={
                            selectedCustomColor
                                ? `Custom color ${colorInputValue.toUpperCase()}`
                                : "Select custom color"
                        }
                    >
                        <Box
                            component="label"
                            aria-label={`${headerType} custom font color`}
                            sx={{
                                width: 24,
                                height: 24,
                                p: 0,
                                borderRadius: "50%",
                                borderWidth: selectedCustomColor ? 2 : 1,
                                borderStyle: selectedCustomColor ? "solid" : "dashed",
                                borderColor: "primary.main",
                                background: selectedCustomColor
                                    ? selectedColor
                                    : "conic-gradient(#ff4d4f, #fadb14, #52c41a, #1677ff, #722ed1, #ff4d4f)",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flex: "0 0 auto",
                                outline: "none",
                                position: "relative",
                                overflow: "hidden",
                                boxShadow: selectedCustomColor
                                    ? "none"
                                    : "inset 0 0 0 2px rgba(255,255,255,0.72)",
                                "&:focus-within": {
                                    boxShadow: "0 0 0 2px rgba(47, 182, 206, 0.24)",
                                },
                            }}
                        >
                            <Box
                                component="input"
                                type="color"
                                value={colorInputValue}
                                aria-label={`${headerType} color picker`}
                                onChange={handleCustomColorChange}
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    width: "100%",
                                    height: "100%",
                                    p: 0,
                                    m: 0,
                                    border: 0,
                                    opacity: 0,
                                    cursor: "pointer",
                                }}
                            />

                            {!selectedCustomColor && (
                                <Box
                                    component="span"
                                    sx={{
                                        width: 14,
                                        height: 14,
                                        borderRadius: "50%",
                                        bgcolor: "rgba(255,255,255,0.92)",
                                        color: "#111827",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        boxShadow: "0 0 0 1px rgba(0,0,0,0.12)",
                                        pointerEvents: "none",
                                    }}
                                >
                                    <AddIcon sx={{ fontSize: 13 }} />
                                </Box>
                            )}
                        </Box>
                    </Tooltip>

                    <Typography
                        variant="caption"
                        sx={{
                            color: selectedCustomColor
                                ? "text.primary"
                                : "text.secondary",
                            fontFamily: selectedCustomColor ? "monospace" : "inherit",
                            fontWeight: 700,
                            lineHeight: 1,
                            whiteSpace: "nowrap",
                            flex: "0 0 auto",
                        }}
                    >
                        {customColorLabel}
                    </Typography>
                </Box>
            </Box>
        );
    }
);
FontColorPicker.displayName = "FontColorPicker";

const FontHeader = memo(
    ({
         headerType,
         settings,
         title,
         colors,
         onFontChange,
         selectMenuProps,
     }) => (
        <Grid item xs={12}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                {title}
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gap: 1.5,
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr) 88px",
                        sm: "minmax(0, 1.4fr) minmax(0, 1fr) 88px",
                    },
                }}
            >
                <FormControl size="small" fullWidth sx={{ gridColumn: { xs: "1 / -1", sm: "auto" } }}>
                    <InputLabel>Font</InputLabel>
                    <Select
                        value={settings.font}
                        onChange={(e) =>
                            onFontChange(headerType, "font", e.target.value)
                        }
                        label="Font"
                        inputProps={{ "aria-label": `${title} font` }}
                        MenuProps={selectMenuProps}
                    >
                        {FONT_OPTIONS.map((font) => (
                            <MenuItem key={font} value={font}>
                                {font}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl size="small" fullWidth>
                    <InputLabel>Style</InputLabel>
                    <Select
                        value={settings.style}
                        onChange={(e) =>
                            onFontChange(headerType, "style", e.target.value)
                        }
                        label="Style"
                        inputProps={{ "aria-label": `${title} style` }}
                        MenuProps={selectMenuProps}
                    >
                        {STYLE_OPTIONS.map((style) => (
                            <MenuItem key={style} value={style}>
                                {style}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <TextField
                    label="Size"
                    size="small"
                    value={settings.size}
                    onChange={(e) => onFontChange(headerType, "size", e.target.value)}
                    type="number"
                    inputProps={{ ...FONT_SIZE_INPUT_PROPS, "aria-label": `${title} size` }}
                />
            </Box>
            <Box sx={{ mt: 1.5 }}>
                <FontColorPicker
                    headerType={headerType}
                    selectedColor={settings.color}
                    colors={colors}
                    onFontChange={onFontChange}
                />
            </Box>
        </Grid>
    )
);

FontHeader.displayName = "FontHeader";

const FontSettingSection = ({
                                fontSettings,
                                onFontChange,
                                selectedColorPalette,
                                loading = false,
                            }) => {
    const theme = useTheme();

    const selectMenuProps = useMemo(
        () => ({
            disablePortal: false,
            disableScrollLock: true,
            disableAutoFocusItem: true,
            anchorOrigin: {
                vertical: "bottom",
                horizontal: "left",
            },
            transformOrigin: {
                vertical: "top",
                horizontal: "left",
            },
            PaperProps: {
                sx: MENU_PAPER_SX,
            },
            MenuListProps: {
                sx: MENU_LIST_SX,
            },
            sx: {
                "& .MuiPaper-root": {
                    boxShadow: theme.shadows[8],
                },
            },
        }),
        [theme.shadows]
    );

    const colors = selectedColorPalette?.colors || [];

    return (
        <Box sx={settingsSectionSx}>
            <Typography variant="h6" fontWeight={700} mb={2}>
                Font Settings
            </Typography>

            <Grid container spacing={2}>
                {loading
                    ? HEADER_CONFIG.map(({ type }) => (
                        <FontHeaderSkeleton key={type} />
                    ))
                    : HEADER_CONFIG.map(({ type, title }) => (
                        <FontHeader
                            key={type}
                            headerType={type}
                            settings={fontSettings[type]}
                            title={title}
                            colors={colors}
                            onFontChange={onFontChange}
                            selectMenuProps={selectMenuProps}
                        />
                    ))}
            </Grid>
        </Box>
    );
};

const fontSettingShape = PropTypes.shape({
    font: PropTypes.string.isRequired,
    style: PropTypes.string.isRequired,
    size: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    color: PropTypes.string.isRequired,
});

FontColorPicker.propTypes = {
    headerType: PropTypes.string.isRequired,
    selectedColor: PropTypes.string,
    colors: PropTypes.arrayOf(PropTypes.string),
    onFontChange: PropTypes.func.isRequired,
};

FontHeader.propTypes = {
    headerType: PropTypes.string.isRequired,
    settings: fontSettingShape.isRequired,
    title: PropTypes.string.isRequired,
    colors: PropTypes.arrayOf(PropTypes.string),
    onFontChange: PropTypes.func.isRequired,
    selectMenuProps: PropTypes.shape({}),
};

FontSettingSection.propTypes = {
    fontSettings: PropTypes.shape({
        header1: fontSettingShape.isRequired,
        header2: fontSettingShape.isRequired,
        header3: fontSettingShape.isRequired,
    }).isRequired,
    onFontChange: PropTypes.func.isRequired,
    selectedColorPalette: PropTypes.shape({
        colors: PropTypes.arrayOf(PropTypes.string),
    }),
    loading: PropTypes.bool,
};

export default FontSettingSection;
