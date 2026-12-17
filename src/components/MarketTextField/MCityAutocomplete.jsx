import { Box, TextField, Typography, Autocomplete } from "@mui/material";
import { Controller } from "react-hook-form";
import PropTypes from 'prop-types';

const MCityAutocomplete = ({
  name,
  control,
  label,
  required,
  placeholder = "",
  variant = "outlined",
  disabled = false,
  options,
  getOptionLabel,
  onChange,
  value,
  width = "100%",
  onAddNewCity,
}) => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "start",
      flexDirection: "column",
      alignItems: "start",
      width: width,
    }}
  >
    {label && (
      <Typography
        variant="subtitle2"
        fontWeight={400}
        color="#000"
        sx={{ fontSize: '0.875rem' }}
      >
        {label} {required && <Typography component="span" color="error">*</Typography>}
      </Typography>
    )}
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <Autocomplete
          {...field}
          options={options}
          getOptionLabel={getOptionLabel}
          onChange={(event, newValue) => {
            field.onChange(newValue);
            if (onChange) {
              onChange(newValue);
            }
          }}
          onInputChange={(event, newInputValue) => {
            if (newInputValue && !options.some(option => getOptionLabel(option) === newInputValue)) {
              onAddNewCity(newInputValue);
            }
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={placeholder}
              variant={variant}
              fullWidth
              error={!!error}
              helperText={error?.message}
              disabled={disabled}
              value={value !== undefined ? value : field.value}
              sx={{
                width: width,
                ".MuiOutlinedInput-root": {
                  borderRadius: "8px",
                  mt: label ? 1 : 0,
                  color: "black",
                  height: '36px',
                  width: { xs: '100%', sm: 385 },
                  fontSize: '0.875rem',
                  backgroundColor: disabled ? '#f0f0f0' : 'inherit',
                },
                "& .MuiInputLabel-root": {
                  color: "#000000",
                },
                "& .MuiFormHelperText-root": {
                  color: "black",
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
      )}
    />
  </Box>
);

MCityAutocomplete.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  disabled: PropTypes.bool,
  options: PropTypes.array.isRequired,
  getOptionLabel: PropTypes.func.isRequired,
  onChange: PropTypes.func,
  value: PropTypes.any,
  width: PropTypes.string,
  onAddNewCity: PropTypes.func.isRequired,
};

export default MCityAutocomplete;