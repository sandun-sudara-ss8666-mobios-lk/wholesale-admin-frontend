import {Box, Container, Grid, Typography} from "@mui/material";
import {iconMap, templateProps} from "../EditableFeatureSection.type.js";

const EditableFeatureSectionDefault = ({features}) => {
  const cols = Math.max(1, features.length);
  const mdPercent = `${(100 / cols).toFixed(4)}%`;

  return (
    <Container maxWidth="lg" sx={{mb: 4}}>
      <Grid container spacing={3}>
        {features.map((feat, idx) => {
          const Icon = iconMap[feat.icon] || iconMap.LocalShipping;
          return (
            <Grid
              item
              key={feat.key || idx}
              sx={{
                flexBasis: {xs: "100%", sm: "50%", md: mdPercent},
                maxWidth: {xs: "100%", sm: "50%", md: mdPercent},
              }}
            >
              <Box sx={{textAlign: "center", py: 2, position: "relative"}}>
                {feat.icon === "custom" && feat.iconSrc ? (
                  <Box
                    component="img"
                    src={typeof feat.iconSrc === "object" ? feat.iconSrc.preview : feat.iconSrc}
                    alt={feat.title}
                    sx={{width: 56, height: 56, objectFit: "contain", mb: 1}}
                  />
                ) : (
                  <Icon sx={{fontSize: 48, color: "#666", mb: 1}} />
                )}
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  {feat.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feat.description}
                </Typography>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
};

EditableFeatureSectionDefault.propTypes = templateProps;

export default EditableFeatureSectionDefault;
