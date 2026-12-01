import React from "react";
import { Box, Container, Grid, Typography } from "@mui/material";
import { templateProps, iconMap } from "../EditableFeatureSection.type.js";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const EditableFeatureSectionClassic = ({ features = [] }) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#FF7A00";

  return (
    <Box sx={{ width: "100%", bgcolor: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "10px", py: 2.5, px: { xs: 2, md: 3 }, my: 3 }}>
      <Container maxWidth="xl" disableGutters>
        <Grid container spacing={2} alignItems="center">
          {features.map((feature, index) => {
            const IconComponent = iconMap[feature.icon] || iconMap.LocalShipping;

            return (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                key={feature.key || index}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  px: { md: 2 },
                  borderRight: { md: index < features.length - 1 ? "1px solid #EEF2F6" : "none" },
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "8px",
                    bgcolor: `${primaryColor}12`,
                    color: primaryColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {feature.iconSrc ? (
                    <img
                      src={feature.iconSrc}
                      alt={feature.title}
                      style={{ width: 28, height: 28, objectFit: "contain" }}
                    />
                  ) : (
                    <IconComponent sx={{ fontSize: 26 }} />
                  )}
                </Box>

                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 800,
                      color: "#0F172A",
                      fontSize: "0.9rem",
                      lineHeight: 1.25,
                      mb: 0.3,
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748B",
                      fontSize: "0.78rem",
                      lineHeight: 1.4,
                      display: "block",
                    }}
                  >
                    {feature.description}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Container>
    </Box>
  );
};

EditableFeatureSectionClassic.propTypes = templateProps;

export default EditableFeatureSectionClassic;
