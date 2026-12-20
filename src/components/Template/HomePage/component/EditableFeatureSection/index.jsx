import {forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useState} from "react";
import {
    Box,
    Button,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ViewAgendaIcon from "@mui/icons-material/ViewAgenda";
import {useParams} from "react-router-dom";
import {normalizeFeaturesData} from "../../homePageDefaults.js";
import {iconMap, indexProps} from "./EditableFeatureSection.type.js";
import getTemplateName from "../../../../../utils/getTemplateName.js";
import {showAlterToast} from "../../../../../utils/swalHelper.js";

const components = {
  default: lazy(() => import("./template/EditableFeatureSection.default.jsx")),
  black: lazy(() => import("./template/EditableFeatureSection.black.jsx")),
  modern: lazy(() => import("./template/EditableFeatureSection.modern.jsx")),
  classic: lazy(() => import("./template/EditableFeatureSection.classic.jsx")),
  minimalist: lazy(() => import("./template/EditableFeatureSection.minimalist.jsx")),
};

const ICON_OPTIONS = [
  { value: "LocalShipping", label: "Shipping", Icon: iconMap.LocalShipping },
  { value: "Security", label: "Security", Icon: iconMap.Security },
  { value: "Support", label: "Support", Icon: iconMap.Support },
  { value: "Payment", label: "Payment", Icon: iconMap.Payment },
  { value: "Star", label: "Star", Icon: iconMap.Star },
  { value: "custom", label: "Upload PNG", Icon: null },
];

const MAX_FEATURES = 5;

const EditableFeatureSection = forwardRef(
  ({
    isEditMode,
    features,
    setFeatures,
    featuresData,
    setFeaturesData,
    templateName: propTemplateName,
    selectedColorPalette,
  }, ref) => {
    const rawFeatures = features !== undefined ? features : featuresData;
    const actualSetFeatures = setFeatures || setFeaturesData;

    const extractPosition = (src) => {
      if (src && typeof src === "object" && src.position) {
        return src.position;
      }
      return "below_banner";
    };

    const [position, setPosition] = useState(() => extractPosition(rawFeatures));
    const [localFeatures, setLocalFeatures] = useState(() =>
      normalizeFeaturesData(rawFeatures, extractPosition(rawFeatures))
    );

    useEffect(() => {
      const currentPos = extractPosition(rawFeatures);
      setPosition(currentPos);
      setLocalFeatures(normalizeFeaturesData(rawFeatures, currentPos));
    }, [rawFeatures]);

    const notifyParent = (featuresList, pos) => {
      const nextList = [...featuresList];
      nextList.position = pos;
      if (typeof actualSetFeatures === "function") {
        actualSetFeatures(nextList);
      }
    };

    useImperativeHandle(ref, () => ({
      handleSave: async () => {
        const toSave = [...localFeatures];
        toSave.position = position;
        if (typeof actualSetFeatures === "function") actualSetFeatures(toSave);
        return toSave;
      },
      handleCancel: () => {
        const origPos = extractPosition(rawFeatures);
        const reverted = normalizeFeaturesData(rawFeatures, origPos);
        setLocalFeatures(reverted);
        setPosition(origPos);
      },
      getContent: async () => {
        const toSave = [...localFeatures];
        toSave.position = position;
        return toSave;
      },
    }));

    const handlePositionChange = (event, newPosition) => {
      if (!newPosition || newPosition === position) return;
      setPosition(newPosition);
      notifyParent(localFeatures, newPosition);
    };

    const addFeature = () => {
      const current = localFeatures || [];
      if (current.length >= MAX_FEATURES) {
          showAlterToast({
          icon: "warning",
          title: `Maximum ${MAX_FEATURES} features allowed`,
          text: `You cannot add more than ${MAX_FEATURES} features.`,
        });
        return;
      }
      const newFeat = {
        key: `feature-${Date.now()}`,
        icon: "LocalShipping",
        title: "New Feature",
        description: "Feature description",
      };
      const next = [...(current || []), newFeat];
      setLocalFeatures(next);
      notifyParent(next, position);
    };

    const deleteFeature = (index) => {
      const next = (localFeatures || []).filter((_, i) => i !== index);
      setLocalFeatures(next);
      notifyParent(next, position);
    };

    const handleChange = (index, field, value) => {
      setLocalFeatures((prev) => {
        const next = prev.map((f, i) => (i === index ? { ...f, [field]: value } : f));
        notifyParent(next, position);
        return next;
      });
    };

    const {templateId} = useParams();
    const currentTemplateName = propTemplateName || getTemplateName(templateId);
    const isDark = currentTemplateName === "black";
    const primaryColor = selectedColorPalette?.primary || "#C9A84C";
    const SelectedComponent = components[currentTemplateName] || components.default;

    return (
      <Suspense fallback={<Box sx={{minHeight: 200}} />}>
        {isEditMode ? (
          <Box sx={{mb: 4}}>
            {/* Position Customization Selector */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                mb: 3,
                borderRadius: 2.5,
                border: "1px solid",
                borderColor: isDark ? "rgba(255, 255, 255, 0.12)" : "divider",
                bgcolor: isDark ? "#141414" : "#FFFFFF",
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between",
                gap: 2,
                boxShadow: isDark
                  ? "0 4px 20px rgba(0, 0, 0, 0.4)"
                  : "0 2px 8px -2px rgba(15, 23, 42, 0.05)",
              }}
            >
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    fontSize: "0.95rem",
                    color: isDark ? "#FFFFFF" : "text.primary",
                  }}
                >
                  <ViewAgendaIcon
                    sx={{
                      fontSize: 20,
                      color: isDark ? primaryColor : "primary.main",
                    }}
                  />
                  Feature Section Placement
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: isDark ? "rgba(255, 255, 255, 0.65)" : "text.secondary",
                    mt: 0.5,
                    display: "block",
                  }}
                >
                  Choose where to display this feature / trust section on your homepage
                </Typography>
              </Box>

              <ToggleButtonGroup
                value={position}
                exclusive
                onChange={handlePositionChange}
                size="small"
                sx={{
                  width: { xs: "100%", md: "auto" },
                  flexDirection: { xs: "column", sm: "row" },
                  bgcolor: isDark ? "#1E1E1E" : "#F1F5F9",
                  p: 0.5,
                  borderRadius: 2,
                  border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "none",
                  "& .MuiToggleButton-root": {
                    px: { xs: 1.5, sm: 2 },
                    py: 0.8,
                    borderRadius: 1.5,
                    border: "none",
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    color: isDark ? "rgba(255, 255, 255, 0.7)" : "#64748B",
                    transition: "all 0.2s ease",
                    "&.Mui-selected": {
                      bgcolor: isDark ? primaryColor : "#FFFFFF",
                      color: isDark ? "#000000" : "primary.main",
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                      "&:hover": {
                        bgcolor: isDark ? primaryColor : "#FFFFFF",
                      },
                    },
                  },
                }}
              >
                <ToggleButton value="below_banner" aria-label="under hero or banner">
                  <ArrowUpwardIcon
                    sx={{
                      fontSize: 16,
                      mr: 1,
                      color:
                        position === "below_banner"
                          ? isDark
                            ? "#000000"
                            : "primary.main"
                          : "inherit",
                    }}
                  />
                  Under Hero / Banner
                </ToggleButton>
                <ToggleButton value="above_footer" aria-label="top of footer">
                  <ArrowDownwardIcon
                    sx={{
                      fontSize: 16,
                      mr: 1,
                      color:
                        position === "above_footer"
                          ? isDark
                            ? "#000000"
                            : "primary.main"
                          : "inherit",
                    }}
                  />
                  Top of Footer (After Products)
                </ToggleButton>
              </ToggleButtonGroup>
            </Paper>

            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{
                fontWeight: 700,
                color: isDark ? "#FFFFFF" : "inherit",
              }}
            >
              Feature Cards Preview
            </Typography>
            <SelectedComponent features={localFeatures} />

            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{
                mt: 3,
                fontWeight: 700,
                color: isDark ? "#FFFFFF" : "inherit",
              }}
            >
              Edit Features
            </Typography>
            <Grid container spacing={3}>
              {localFeatures.map((feat, idx) => (
                  <Grid item xs={12} sm={6} md={4} key={feat.key || idx}>
                    <Box
                      sx={{
                        p: 2,
                        border: isDark
                          ? "1px solid rgba(255, 255, 255, 0.12)"
                          : "1px solid #ddd",
                        bgcolor: isDark ? "#141414" : "#FFFFFF",
                        color: isDark ? "#FFFFFF" : "inherit",
                        borderRadius: 2,
                        position: "relative",
                        boxShadow: isDark
                          ? "0 4px 16px rgba(0, 0, 0, 0.3)"
                          : "none",
                      }}
                    >
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteFeature(idx)}
                        sx={{ position: "absolute", top: 6, right: 6 }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>

                      <FormControl fullWidth size="small" sx={{ mb: 1.5, mt: 0.5 }}>
                        <InputLabel
                          id={`icon-select-label-${idx}`}
                          sx={{ color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined }}
                        >
                          Icon
                        </InputLabel>
                        <Select
                          labelId={`icon-select-label-${idx}`}
                          value={feat.icon}
                          label="Icon"
                          onChange={(e) =>
                            handleChange(idx, "icon", e.target.value)
                          }
                          sx={{
                            color: isDark ? "#FFFFFF" : undefined,
                            bgcolor: isDark ? "#1E1E1E" : undefined,
                            "& .MuiOutlinedInput-notchedOutline": {
                              borderColor: isDark
                                ? "rgba(255, 255, 255, 0.2)"
                                : undefined,
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "& .MuiSvgIcon-root": {
                              color: isDark ? primaryColor : undefined,
                            },
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: isDark
                                ? {
                                    bgcolor: "#1A1A1A",
                                    color: "#FFFFFF",
                                    border: "1px solid rgba(255, 255, 255, 0.15)",
                                  }
                                : {},
                            },
                          }}
                          renderValue={(val) => {
                            const Cmp = iconMap[val] || iconMap.LocalShipping;
                            return (
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                {val === "custom" ? (
                                  <span>
                                    {ICON_OPTIONS.find((o) => o.value === val)?.label || val}
                                  </span>
                                ) : (
                                  <>
                                    <Cmp sx={{ fontSize: 20 }} />
                                    <span>
                                      {ICON_OPTIONS.find((o) => o.value === val)?.label || val}
                                    </span>
                                  </>
                                )}
                              </Box>
                            );
                          }}
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                {opt.value === "custom" ? (
                                  <span>{opt.label}</span>
                                ) : (
                                  <>
                                    <opt.Icon sx={{ fontSize: 20 }} />
                                    <span>{opt.label}</span>
                                  </>
                                )}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      {feat.icon === "custom" && (
                        <Box sx={{ mb: 1.5 }}>
                          <input
                            accept="image/png"
                            id={`icon-upload-${idx}`}
                            type="file"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const file = e.target.files && e.target.files[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                  handleChange(idx, "iconSrc", {
                                      file: file,
                                      preview: ev.target.result,
                                  });
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                          <label htmlFor={`icon-upload-${idx}`}>
                            <Button
                              variant="outlined"
                              component="span"
                              size="small"
                              sx={
                                isDark
                                  ? {
                                      color: primaryColor,
                                      borderColor: primaryColor,
                                      "&:hover": {
                                        borderColor: "#FFFFFF",
                                        color: "#FFFFFF",
                                      },
                                    }
                                  : undefined
                              }
                            >
                              Upload PNG
                            </Button>
                          </label>
                        </Box>
                      )}

                      <TextField
                        label="Feature Title"
                        value={feat.title}
                        size="small"
                        onChange={(e) => handleChange(idx, "title", e.target.value)}
                        InputLabelProps={{
                          sx: { color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined },
                        }}
                        sx={{
                          mb: 1.5,
                          "& .MuiOutlinedInput-root": {
                            color: isDark ? "#FFFFFF" : undefined,
                            bgcolor: isDark ? "#1E1E1E" : undefined,
                            "& fieldset": {
                              borderColor: isDark
                                ? "rgba(255, 255, 255, 0.2)"
                                : undefined,
                            },
                            "&:hover fieldset": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                          },
                        }}
                        fullWidth
                      />
                      <TextField
                        label="Feature Description"
                        value={feat.description}
                        size="small"
                        onChange={(e) => handleChange(idx, "description", e.target.value)}
                        InputLabelProps={{
                          sx: { color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined },
                        }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            color: isDark ? "#FFFFFF" : undefined,
                            bgcolor: isDark ? "#1E1E1E" : undefined,
                            "& fieldset": {
                              borderColor: isDark
                                ? "rgba(255, 255, 255, 0.2)"
                                : undefined,
                            },
                            "&:hover fieldset": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                          },
                        }}
                        fullWidth
                      />
                    </Box>
                  </Grid>
              ))}
              <Grid item xs={12}>
                <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                  <Button
                    startIcon={<AddIcon />}
                    variant={isDark ? "contained" : "outlined"}
                    onClick={addFeature}
                    sx={
                      isDark
                        ? {
                            bgcolor: primaryColor,
                            color: "#000000",
                            fontWeight: 700,
                            px: 3,
                            py: 1,
                            borderRadius: 1.5,
                            boxShadow: `0 4px 14px ${primaryColor}40`,
                            "&:hover": {
                              bgcolor: "#FFFFFF",
                              color: "#000000",
                            },
                          }
                        : undefined
                    }
                  >
                    Add Feature
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )
            : (
          <SelectedComponent features={localFeatures} />
        )}
      </Suspense>
    );
  }
);

EditableFeatureSection.displayName = "EditableFeatureSection";
EditableFeatureSection.propTypes = indexProps;

export default EditableFeatureSection;
