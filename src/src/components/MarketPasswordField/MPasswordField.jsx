import {useState} from "react";
import {Box, IconButton, InputAdornment, TextField, Typography,} from "@mui/material";
import {Controller} from "react-hook-form";
import {Visibility, VisibilityOff} from "@mui/icons-material";
import PropTypes from "prop-types";

const MPasswordField = ({
  name,
  control,
  required,
  label,
  placeholder = "",
  variant = "outlined",
  ...rest
}) => {
  const [showPassword, setShowPassword] = useState(false);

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
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            value={field.value ?? ""}
            type={showPassword ? "text" : "password"}
            variant={variant}
            placeholder={placeholder}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                    sx={{ color: "#2FB6CE" }}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            fullWidth
            sx={{
              ".MuiOutlinedInput-root": {
                borderRadius: "8px",
                mt: 1,
                color: "black",
                height: "36px",
                fontSize: "0.875rem",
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
            {...rest}
          />
        )}
      />
    </Box>
  );
};

MPasswordField.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
};

export default MPasswordField;
