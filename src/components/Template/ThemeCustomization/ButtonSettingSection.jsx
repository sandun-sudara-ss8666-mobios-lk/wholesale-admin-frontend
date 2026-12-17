import React, { memo, useMemo } from "react";
import { Box, Skeleton, TextField, Typography, useTheme } from "@mui/material";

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

const ButtonSettingSkeleton = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
      {[1, 2].map((item) => (
          <Box key={item}>
            <Skeleton variant="text" width="35%" height={24} sx={{ mb: 1 }} />
            <Skeleton variant="rounded" height={40} />
          </Box>
      ))}
    </Box>
);

const ButtonSettingField = memo(
    ({ field, value, onChange, inputSx }) => (
        <Box>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
            {field.label}
          </Typography>

          <TextField
              type="number"
              value={value}
              onChange={(e) => onChange(field.key, null, e.target.value)}
              size="small"
              sx={inputSx}
              inputProps={field.inputProps}
          />
        </Box>
    )
);

const ButtonSettingSection = ({
                                buttonSettings,
                                onButtonSettingChange,
                                loading = false,
                              }) => {
  const theme = useTheme();

  const containerSx = useMemo(
      () => ({
        border: 1,
        borderColor: theme.palette.primary.main,
        borderRadius: "10px",
        p: { xs: 2, sm: 3 },
        height: "100%",
        minHeight: "300px",
        display: "flex",
        flexDirection: "column",
      }),
      [theme.palette.primary.main]
  );

  const inputSx = useMemo(
      () => ({
        width: "100%",
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.palette.primary.main,
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.palette.primary.main,
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.palette.primary.main,
        },
      }),
      [theme.palette.primary.main]
  );

  return (
      <Box sx={containerSx}>
        <Typography variant="subtitle1" sx={{ mb: 3, fontWeight: 600 }}>
          Button Setting
        </Typography>

        {loading ? (
            <ButtonSettingSkeleton />
        ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
              {BUTTON_SETTING_FIELDS.map((field) => (
                  <ButtonSettingField
                      key={field.key}
                      field={field}
                      value={buttonSettings[field.key]}
                      onChange={onButtonSettingChange}
                      inputSx={inputSx}
                  />
              ))}
            </Box>
        )}
      </Box>
  );
};

export default ButtonSettingSection;