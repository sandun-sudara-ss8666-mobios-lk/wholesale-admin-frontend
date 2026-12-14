import { Box, Typography, Grid, useTheme } from "@mui/material";
import MTextField from "../../MarketTextField/MTextField";
import PropTypes from "prop-types";

function ProductOrganization({ control }) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        backgroundColor: "white",
        border: `1px solid ${theme.palette.primary.main}`,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
      }}
    >
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Product organization
      </Typography>

      <Grid container spacing={2} sx={{ marginBottom: 2 }}>
        <Grid item xs={12}>
          <MTextField
            control={control}
            name="vendor"
            label="Vendor"
            placeholder="Enter vendor name"
          />
        </Grid>
      </Grid>
    </Box>
  );
}

ProductOrganization.propTypes = {
  control: PropTypes.object.isRequired,
};

export default ProductOrganization;
