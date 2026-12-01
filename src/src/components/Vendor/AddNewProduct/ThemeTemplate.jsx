import { Box, Typography, Grid, useTheme } from "@mui/material";
import MTextField from "../../MarketTextField/MTextField";
import MSearchableDropdown from "../../MarketDropDown/MSearchableDropdown";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";

function ThemeTemplate({ control, id, productDetails, onThemeChange }) {
  const theme = useTheme();
  const [themeOptions, setThemeOptions] = useState([]);
  const [selectedTheme, setSelectedTheme] = useState("");

  // Populate theme template options
  useEffect(() => {
    // Mock theme template data - replace with actual API call or data source
    const mockThemeOptions = [
      { value: "default", label: "Default Theme" },
      { value: "modern", label: "Modern Theme" },
      { value: "classic", label: "Classic Theme" },
      { value: "minimalist", label: "Minimalist Theme" },
      { value: "colorful", label: "Colorful Theme" },
      { value: "dark", label: "Dark Theme" },
      { value: "light", label: "Light Theme" },
      { value: "corporate", label: "Corporate Theme" },
      { value: "creative", label: "Creative Theme" },
      { value: "elegant", label: "Elegant Theme" }
    ];
    setThemeOptions(mockThemeOptions);
  }, []);

  // Handle theme selection
  const handleThemeChange = (value) => {
    const selectedValue = value?.value || "";
    setSelectedTheme(selectedValue);

    // Call parent callback if provided
    if (onThemeChange) {
      onThemeChange(selectedValue);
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
        Theme Template
      </Typography>

      <Grid container spacing={2} sx={{ marginBottom: 2 }}>
        <Grid item xs={12}>
          <MSearchableDropdown
            control={control}
            label="Theme Template"
            name="themeTemplate"
            options={themeOptions}
            placeholder="Select a theme template"
            fullWidth
            onChange={handleThemeChange}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

ThemeTemplate.propTypes = {
  control: PropTypes.object.isRequired,
  id: PropTypes.any,
  productDetails: PropTypes.shape({
    video_url: PropTypes.string,
  }),
  onThemeChange: PropTypes.func,
};

ThemeTemplate.defaultProps = {
  id: null,
  productDetails: {
    video_url: "",
  },
  onThemeChange: null,
};

export default ThemeTemplate;