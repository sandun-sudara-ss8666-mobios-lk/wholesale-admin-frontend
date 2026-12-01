import {useState} from "react";
import {Box, IconButton, InputAdornment, TextField, Typography,} from "@mui/material";
import {Controller} from "react-hook-form";
import {Visibility, VisibilityOff} from "@mui/icons-material";
import PropTypes from "prop-types";
import {useSelector} from "react-redux";

const LPasswordField = ({
  name,
  control,
  required,
  label,
  placeholder = "",
  variant = "outlined",
  value, // Added to handle the value prop
  onChange, // Added to handle the onChange prop
  onCopy,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const selectedColorPalette = useSelector(
      (state) => state.basic.selectedPalette
  );
  const handleClickShowPassword = () => setShowPassword((prev) => !prev);
  const handleMouseDownPassword = (event) => event.preventDefault();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "start",
        flexDirection: "column",
        alignItems: "start",
        mb: 2,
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
            type={showPassword ? "text" : "password"}
            inputProps={{ "aria-label": label || placeholder || name }}
            placeholder={placeholder}
            variant={variant}
            fullWidth
            error={!!error}
            helperText={error?.message}
            value={value !== undefined ? value : field.value} // Use the value prop if provided, otherwise use the field value
            onChange={(e) => {
              field.onChange(e); // Call the default onChange handler
              if (onChange) {
                onChange(e); // Call the custom onChange handler
              }
            }}
            onCopy={onCopy}
            sx={{
              ".MuiOutlinedInput-root": {
                borderRadius: "8px",
                mt: 1,
                color: "black",
                bgcolor: selectedColorPalette.secondary,
                height: "36px",
                fontSize: "12px",
                // Add border color for disabled state
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: `${selectedColorPalette.primary} !important`,
                },
                // Ensure border color stays consistent on hover when disabled
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: `${selectedColorPalette.primary} !important`,
                },
                // Ensure border color stays consistent on focus when disabled
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: `${selectedColorPalette.primary} !important`,
                },
              },
              "& .MuiInputLabel-root": {
                color: "#000000",
              },
              "& .MuiFormHelperText-root": {
                color: "black",
              },
              "& .MuiInputBase-input": {
                height: "10px",
              },
            }}
            InputLabelProps={{
              style: { color: "#000000" },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                    sx={{ color: "#CD18183D" }}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        )}
      />
    </Box>
  );
};

LPasswordField.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  value: PropTypes.any,
  onChange: PropTypes.func,
  onCopy: PropTypes.func,
};

export default LPasswordField;
