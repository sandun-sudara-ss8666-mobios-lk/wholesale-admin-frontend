import {Box, TextField, Typography} from "@mui/material";
import {Controller} from "react-hook-form";
import PropTypes from "prop-types";
import {useSelector} from "react-redux";

const LTextField = ({
  name,
  control,
  label,
  required,
  placeholder = "",
  variant = "outlined",
  isBlueborder,
  disabled = false,
  InputProps = {}, // Added to pass custom InputProps (for icons, etc.)
  value, // Added to handle the value prop
  onChange, // Added to handle the onChange prop
  multiline = false, // Added to handle multiline text fields
  rows, // Added to handle the number of rows for multiline text fields
  autoComplete = "off", // Added to handle autoComplete prop
}) => {
    const selectedColorPalette = useSelector((state) => state.basic.selectedPalette);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "start",
        flexDirection: "column",
        alignItems: "start",
        width: "100%",
      }}
    >
      {label && (
        <Typography
          variant=""
          fontWeight={400}
          color="#000"
          sx={{ fontSize: "12px" }}
        >
          {label}{" "}
          {required && (
            <Typography component="span" color="error">
              *
            </Typography>
          )}
        </Typography>
      )}
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            autoComplete={autoComplete || "off"}
            inputProps={{ "aria-label": label || placeholder || name }}
            placeholder={placeholder}
            variant={variant}
            fullWidth
            error={!!error}
            helperText={error?.message}
            disabled={disabled}
            InputProps={InputProps}
            value={value !== undefined ? value : field.value} // Use the value prop if provided, otherwise use the field value
            onChange={(e) => {
              field.onChange(e); // Call the default onChange handler
              if (onChange) {
                onChange(e); // Call the custom onChange handler
              }
            }}
            multiline={multiline}
            rows={rows}
            sx={{
              ".MuiOutlinedInput-root": {
                borderRadius: "8px",
                mt: label ? 1 : 0,
                color: "black",
                height: multiline ? "auto" : "36px",
                fontSize: "12px",
                backgroundColor: disabled ? "#BFDBDF" : selectedColorPalette.secondary,
                // Apply correct border color logic for isBlueborder and disabled state
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: isBlueborder
                    ? "#2FB6CE" // Blue border when isBlueborder is true
                    : disabled
                    ? "#6DCBDC" // Lighter border color when disabled
                    : selectedColorPalette.primary, // Default color when neither isBlueborder nor disabled
                },
                // Ensure border color stays consistent on hover when disabled or blue border
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: isBlueborder
                    ? "#2FB6CE"
                    : disabled
                    ? "#6DCBDC"
                    : selectedColorPalette.primary, // Apply hover color depending on blue border or disabled
                },
                // Ensure border color stays consistent on focus when disabled or blue border
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: isBlueborder ? "#2FB6CE" :selectedColorPalette.primary, // Apply focus color depending on blue border or disabled
                },
              },
              "& .MuiInputLabel-root": {
                color: "#000000",
              },
              "& .MuiFormHelperText-root": {
                color: "error",
              },
              "& .MuiInputBase-input": {
                height: "auto",
              },
            }}
            InputLabelProps={{
              style: { color: "#000000" },
            }}
          />
        )}
      />
    </Box>
  );
};

LTextField.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  isBlueborder: PropTypes.bool, // Added isBlueborder prop
  disabled: PropTypes.bool, // Added disabled prop
  InputProps: PropTypes.object,
  value: PropTypes.any,
  onChange: PropTypes.func,
  multiline: PropTypes.bool,
  rows: PropTypes.number,
  autoComplete: PropTypes.string,
};

export default LTextField;
