import { Box, Skeleton, TextField, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { settingsSectionSx } from "./settingsStyles.js";

const BUTTON_SETTING_FIELDS = [
  {
    key: "cornerRadius",
    label: "Corner Radius",
    inputProps: { min: 0, max: 50 },
  },
  {
    key: "padding",
    label: "Padding",
    inputProps: { min: 0, max: 50 },
  },
];

function ButtonSettingSection({ buttonSettings, onButtonSettingChange, loading = false }) {
  return (
    <Box sx={settingsSectionSx}>
      <Typography variant="h6" fontWeight={700} mb={2}>
        Button Settings
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
        {BUTTON_SETTING_FIELDS.map((field) => loading ? (
          <Skeleton key={field.key} variant="rounded" height={40} />
        ) : (
          <TextField
            key={field.key}
            type="number"
            label={field.label}
            value={buttonSettings[field.key] ?? ""}
            onChange={(e) => onButtonSettingChange(field.key, null, e.target.value)}
            fullWidth
            size="small"
            inputProps={field.inputProps}
          />
        ))}
      </Box>
    </Box>
  );
}

ButtonSettingSection.propTypes = {
  buttonSettings: PropTypes.object.isRequired,
  onButtonSettingChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default ButtonSettingSection;
