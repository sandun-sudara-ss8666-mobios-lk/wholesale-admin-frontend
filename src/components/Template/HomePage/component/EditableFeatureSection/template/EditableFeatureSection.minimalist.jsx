import { Box, Container, Grid, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { iconMap, templateProps } from "../EditableFeatureSection.type.js";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const EditableFeatureSectionMinimalist = ({ features }) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#C48464";
  const safeFeatures = Array.isArray(features) ? features : [];
  const cols = Math.max(1, safeFeatures.length);
  const mdSpan = Math.max(2.4, 12 / cols);

  return (
    <Container
      maxWidth="xl"
      sx={{
        my: { xs: 2.5, md: 3.5 },
        px: { xs: 2, sm: 3, md: 5 },
      }}
    >
      <Box
        sx={{
          bgcolor: "#FFFFFF",
          borderRadius: { xs: "18px", md: "24px" },
          border: "1px solid rgba(226, 218, 208, 0.45)",
          boxShadow: "0 4px 20px -4px rgba(42, 33, 27, 0.03)",
          py: { xs: 2, sm: 2.4, md: 2.8 },
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Grid container spacing={{ xs: 2.5, sm: 3, md: 2 }} alignItems="center">
          {safeFeatures.map((feat, idx) => {
            const Icon = iconMap[feat.icon] || iconMap.LocalShipping;
            const isLast = idx === safeFeatures.length - 1;

            return (
              <Grid
                item
                xs={12}
                sm={6}
                md={mdSpan}
                key={feat.key || idx}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.8,
                  pr: { md: isLast ? 0 : 2 },
                  borderRight: {
                    md: isLast ? "none" : "1px solid rgba(226, 218, 208, 0.35)",
                  },
                  transition: "transform 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    "& .feature-icon-box": {
                      bgcolor: alpha(primaryColor, 0.16),
                      transform: "scale(1.04)",
                    },
                  },
                }}
              >
                {/* Minimal Compact Icon Badge */}
                <Box
                  className="feature-icon-box"
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    bgcolor: alpha(primaryColor, 0.09),
                    color: primaryColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "all 0.25s ease",
                  }}
                >
                  {feat.iconSrc ? (
                    <Box
                      component="img"
                      src={feat.iconSrc}
                      alt={feat.title}
                      sx={{ width: 22, height: 22, objectFit: "contain" }}
                    />
                  ) : (
                    <Icon sx={{ fontSize: 21 }} />
                  )}
                </Box>

                {/* Compact Text Lockup */}
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      color: "#1A1512",
                      lineHeight: 1.25,
                      mb: 0.3,
                      fontFamily: "'Inter', sans-serif",
                      letterSpacing: "-0.01em",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {feat.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#7A6C62",
                      fontSize: "0.76rem",
                      lineHeight: 1.35,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                    }}
                  >
                    {feat.description}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Box>
    </Container>
  );
};

EditableFeatureSectionMinimalist.displayName = "EditableFeatureSectionMinimalist";
EditableFeatureSectionMinimalist.propTypes = templateProps;

export default EditableFeatureSectionMinimalist;
