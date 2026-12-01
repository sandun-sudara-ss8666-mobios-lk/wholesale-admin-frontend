import React from "react";
import { Box, Card, Container, Grid, Typography } from "@mui/material";
import { iconMap, templateProps } from "../EditableFeatureSection.type.js";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const EditableFeatureSectionModern = ({ features }) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";
  const safeFeatures = Array.isArray(features) ? features : [];
  const cols = Math.max(1, safeFeatures.length);
  const mdSpan = Math.max(3, Math.floor(12 / cols));

  return (
    <Container maxWidth="xl" sx={{ my: 4, px: { xs: 1.5, sm: 3 } }}>
      <Grid container spacing={2.5}>
        {safeFeatures.map((feat, idx) => {
          const Icon = iconMap[feat.icon] || iconMap.LocalShipping;

          return (
            <Grid
              item
              xs={12}
              sm={6}
              md={mdSpan}
              key={feat.key || idx}
            >
              <Card
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  height: "100%",
                  borderRadius: "20px",
                  background: "#FFFFFF",
                  border: "1.5px solid rgba(226, 232, 240, 0.85)",
                  boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.04)",
                  display: "flex",
                  flexDirection: { xs: "row", sm: "column" },
                  alignItems: { xs: "center", sm: "flex-start" },
                  gap: 2,
                  transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    borderColor: "rgba(14, 165, 233, 0.4)",
                    boxShadow: "0 18px 30px -10px rgba(14, 165, 233, 0.15)",
                  },
                }}
              >
                {/* Modern Icon Squircle Container */}
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(99, 102, 241, 0.12) 100%)",
                    border: "1px solid rgba(14, 165, 233, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {feat.icon === "custom" && feat.iconSrc ? (
                    <Box
                      component="img"
                      src={
                        typeof feat.iconSrc === "object"
                          ? feat.iconSrc.preview
                          : feat.iconSrc
                      }
                      alt={feat.title}
                      sx={{ width: 28, height: 28, objectFit: "contain" }}
                    />
                  ) : (
                    <Icon sx={{ fontSize: 26, color: primaryColor }} />
                  )}
                </Box>

                {/* Typography Block */}
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 800,
                      color: "#0F172A",
                      fontSize: "0.98rem",
                      mb: 0.5,
                      lineHeight: 1.25,
                    }}
                  >
                    {feat.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#64748B",
                      fontSize: "0.82rem",
                      lineHeight: 1.45,
                    }}
                  >
                    {feat.description}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
};

EditableFeatureSectionModern.propTypes = templateProps;

export default EditableFeatureSectionModern;
