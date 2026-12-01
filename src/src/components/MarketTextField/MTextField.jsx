import {Box, TextField, Typography} from "@mui/material";
import {Controller, useFormContext} from "react-hook-form";
import PropTypes from "prop-types";

const MTextField = ({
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
  const formContext = useFormContext();
  const activeControl = control || formContext?.control;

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
          variant="subtitle2"
          fontWeight={400}
          color="#000"
          sx={{ fontSize: "0.875rem" }}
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
        control={activeControl}
        name={name}
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            autoComplete={autoComplete || "off"}
            placeholder={placeholder}
            variant={variant}
            fullWidth
            error={!!error}
            helperText={error?.message}
            disabled={disabled}
            InputProps={InputProps}
            value={value !== undefined ? value : field.value ?? ""}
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
                fontSize: "0.875rem",
                backgroundColor: disabled ? "#BFDBDF" : "",
                // Apply correct border color logic for isBlueborder and disabled state
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: isBlueborder
                    ? "#2FB6CE" // Blue border when isBlueborder is true
                    : disabled
                    ? "#6DCBDC" // Lighter border color when disabled
                    : "", // Default color when neither isBlueborder nor disabled
                },
                // Ensure border color stays consistent on hover when disabled or blue border
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: isBlueborder ? "#2FB6CE": disabled?"#6DCBDC" : "#BDBDBD", // Apply hover color depending on blue border or disabled
                },
                // Ensure border color stays consistent on focus when disabled or blue border
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: isBlueborder ? "#2FB6CE" : "#BDBDBD", // Apply focus color depending on blue border or disabled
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

MTextField.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object,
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
};

export default MTextField;
