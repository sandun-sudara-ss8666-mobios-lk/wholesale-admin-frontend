import {Box, Grid, Typography} from "@mui/material";
import {iconMap, templateProps} from "../EditableFeatureSection.type.js";

const EditableFeatureSectionBlack = ({features = []}) => {
  if (!features.length) return null;

  return (
    <Box
      component="section"
      sx={{
        borderTop: "1px solid",
        borderBottom: "1px solid",
        borderColor: "#D4AF37",
        backgroundColor: "action.hover",
        marginTop: "2rem",
          background:'black'
      }}
    >
      <Box disableGutters>
        <Grid container>
          {features.map((feat, index) => {
            const Icon = iconMap[feat.icon] || iconMap.LocalShipping;
            return (
              <Grid
                item
                xs={12} md={2.4}
                key={feat.key || index}
                sx={{
                  borderRight: {
                    md: index !== features.length - 1 ? "1px solid" : "none",
                  },
                  borderBottom: {
                    xs: index !== features.length - 1 ? "1px solid" : "none",
                    md: "none",
                  },
                  borderColor: "#D4AF37",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    py: 3,
                    px: 3,
                    justifyContent: {xs: "center", md: "flex-start"},
                  }}
                >
                  <Box
                    sx={{
                      color: "goldenrod",
                      display: "flex",
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    {feat.icon === "custom" && feat.iconSrc ? (
                      <Box
                        component="img"
                        src={typeof feat.iconSrc === "object" ? feat.iconSrc.preview : feat.iconSrc}
                        alt={feat.title}
                        sx={{width: 32, height: 32, objectFit: "contain"}}
                      />
                    ) : (
                      <Icon sx={{fontSize: 28}} />
                    )}
                  </Box>

                  <Box>
                    <Typography
                      sx={{
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        letterSpacing: 0.5,
                      }}
                    >
                      {feat.title}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.75rem",
                        color: "text.secondary",
                      }}
                    >
                      {feat.description}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Box>
    </Box>
  );
};

EditableFeatureSectionBlack.propTypes = templateProps;

export default EditableFeatureSectionBlack;
