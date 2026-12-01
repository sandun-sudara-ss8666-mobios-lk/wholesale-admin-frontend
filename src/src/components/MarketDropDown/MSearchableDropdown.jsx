import PropTypes from "prop-types";
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  FormControl,
  FormHelperText,
  MenuItem,
  useTheme,
} from "@mui/material";
import { Controller } from "react-hook-form";

const MSearchableDropdown = ({
  name,
  control,
  label,
  placeholder,
  options,
  disabled = false,
  fullWidth = false,
  onChange,
  required,
}) => {
  const theme = useTheme();
  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange: fieldOnChange, value: fieldValue },
        fieldState: { error },
      }) => (
        <Box
          sx={{
            display: "flex",
            justifyContent: "start",
            flexDirection: "column",
            alignItems: "start",
            width: fullWidth ? "100%" : "auto",
          }}
        >
          {label && (
            <Typography
              variant="subtitle2"
              fontWeight={400}
              color="#000"
              sx={{ fontSize: "0.875rem" }} // Reduced font size
            >
              {label}
              {required && (
                <Typography component="span" color="error">
                  {" "}
                  *
                </Typography>
              )}
            </Typography>
          )}
          <FormControl
            fullWidth={fullWidth}
            variant="outlined"
            sx={{ mt: label ? 1 : 0 }}
            error={!!error}
          >
            <Autocomplete
              fullWidth={fullWidth}
              options={options}
              value={
                options.find((option) => option.value === fieldValue?.value) ||
                null
              }
              getOptionLabel={(option) => option.label || option.title || ""}
              isOptionEqualToValue={(option, value) =>
                option.value === value.value
              }
              onChange={(_, selectedValue) => {
                fieldOnChange(selectedValue);
                if (onChange) {
                  onChange(selectedValue);
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={placeholder}
                  variant="outlined"
                  fullWidth
                  disabled={disabled}
                  error={!!error} // Apply error state to TextField
                  sx={{
                    ".MuiOutlinedInput-root": {
                      borderRadius: "8px",
                      color: "black",
                      height: "36px",
                      padding: "2.5px 8px",
                      backgroundColor: disabled ? "#f0f0f0" : "inherit",
                    },
                    "& .MuiInputLabel-root": {
                      color: "#000000",
                    },
                    "& .MuiFormHelperText-root": {
                      color: "black",
                    },
                    "& .MuiInputBase-input": {
                      height: "8px",
                      paddingTop: "4px",
                      paddingBottom: "4px",
                      fontSize: "0.875rem",
                    },
                    "& .MuiSvgIcon-root": {
                      color: "black",
                      fontSize: "20px",
                    },
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: error ? "red" : "#dbdbdb", // Change border color based on error state
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: error
                        ? "red"
                        : `${theme.palette.primary.main}`, // Change border color on hover based on error state
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: error ? "red" : `${theme.palette.primary.main}`, // Change border color on focus based on error state
                    },
                  }}
                  InputLabelProps={{
                    style: { color: "#000000" },
                  }}
                />
              )}
              disabled={disabled}
              renderOption={(props, option) => (
                <MenuItem
                  {...props}
                  key={option.id || option.value}
                  value={option.value || option.title}
                  style={{ color: "black", fontSize: "0.875rem" }}
                >
                  {option.label || option.title}
                </MenuItem>
              )}
            />
            {error && <FormHelperText error>{error.message}</FormHelperText>}
          </FormControl>
        </Box>
      )}
    />
  );
};

MSearchableDropdown.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  options: PropTypes.array,
  disabled: PropTypes.bool,
  fullWidth: PropTypes.bool,
  onChange: PropTypes.func,
  required: PropTypes.bool,
};

export default MSearchableDropdown;
