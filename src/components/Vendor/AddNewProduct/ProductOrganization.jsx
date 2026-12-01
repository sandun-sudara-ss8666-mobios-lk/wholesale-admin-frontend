import { Box, Typography, Grid, useTheme } from "@mui/material";
import MTextField from "../../MarketTextField/MTextField";
import MSearchableDropdown from "../../MarketDropDown/MSearchableDropdown";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";

function ProductOrganization({
  control,
  id,
  productDetails,
  onCategoryChange,
}) {
  const theme = useTheme();
  const [CategoryOptions, setCategoryOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  // Example: Populate sub-sub-category options (replace with your actual data fetching logic)
  useEffect(() => {
    // Mock data - replace with actual API call or data source
    const mockOptions = [
      { value: "physical", label: "Physical" },
      { value: "digital", label: "Digital" },
    ];
    setCategoryOptions(mockOptions);
  }, []);

  // Handle category selection
  const handleCategoryChange = (value) => {
    const selectedValue = value?.value || "";
    setSelectedCategory(selectedValue);
    
    // Call parent callback if provided
    if (onCategoryChange) {
      onCategoryChange(selectedValue);
    }
  };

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
            name="type"
            label="Type"
            placeholder="Enter product type"
          />
        </Grid>
        <Grid item xs={12}>
          <MTextField
            control={control}
            name="vendor"
            label="Vendor"
            placeholder="Enter vendor name"
          />
        </Grid>
        <Grid item xs={12}>
          <MSearchableDropdown
            control={control}
            label="Product type"
            name="Category"
            options={CategoryOptions}
            placeholder="Select product type"
            fullWidth
            onChange={handleCategoryChange}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

ProductOrganization.propTypes = {
  control: PropTypes.object.isRequired,
  id: PropTypes.any,
  productDetails: PropTypes.shape({
    video_url: PropTypes.string,
  }),
  onCategoryChange: PropTypes.func,
};

ProductOrganization.defaultProps = {
  id: null,
  productDetails: {
    video_url: "",
  },
  onCategoryChange: null,
};

export default ProductOrganization;