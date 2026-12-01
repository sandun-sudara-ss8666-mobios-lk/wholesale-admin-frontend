import PropTypes from 'prop-types';
import { Autocomplete, TextField, Box, Typography, FormControl, FormHelperText, MenuItem } from '@mui/material';
import { Controller } from 'react-hook-form';

const MDSearchableDropdown = ({
  name,
  control,
  label,
  placeholder,
  options,
  disabled = false,
  fullWidth = false,
  onChange,
  onInputChange, // Add onInputChange prop
  required,
}) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { onChange: fieldOnChange, value: fieldValue }, fieldState: { error } }) => (
      <Box
        sx={{
          display: "flex",
          justifyContent: "start",
          flexDirection: "column",
          alignItems: "start",
          width: fullWidth ? '100%' : 'auto',
        }}
      >
        {label && (
          <Typography
            variant="subtitle2"
            fontWeight={400}
            color="#000"
            sx={{ fontSize: '0.875rem' }}
          >
            {label}
            {required && <Typography component="span" color="error"> *</Typography>}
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
            value={options.find((option) => option.value === fieldValue) || null} // Match based on value
            getOptionLabel={(option) => option.label || ""} // Use label for display
            isOptionEqualToValue={(option, value) => option.value === value} // Match value directly
            onChange={(_, selectedValue) => {
              fieldOnChange(selectedValue ? selectedValue.value : null); // Pass only value to react-hook-form

              if (onChange) {
                onChange(selectedValue);
              }
            }}
            onInputChange={(_, value, reason) => {
              // Search only for text entered by the user. Selecting or clearing
              // an option must not trigger another API request.
              if (reason === 'input' && onInputChange) {
                onInputChange(value);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={placeholder}
                variant="outlined"
                fullWidth
                disabled={disabled}
                error={!!error}
                sx={{
                  height: 36,
                  fontSize: '0.875rem',
                  ".MuiOutlinedInput-root": {
                    borderRadius: '8px',
                    color: 'black',
                    height: '36px',
                    padding: '2.5px 8px',
                    backgroundColor: disabled ? '#f0f0f0' : 'inherit',
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: error ? "red" : "#dbdbdb",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: error ? "red" : "black",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: error ? "red" : "black",
                  },
                  "& .MuiInputBase-input": {
                    fontSize: '0.875rem',
                  },
                }}
              />
            )}
            disabled={disabled}
            renderOption={(props, option) => (
              <MenuItem
                {...props}
                key={option.value}
                value={option.value}
                style={{ color: 'black', fontSize: '0.875rem' }}
              >
                {option.label}
              </MenuItem>
            )}
          />
          {error && (
            <FormHelperText error>{error.message}</FormHelperText>
          )}
        </FormControl>
      </Box>
    )}
  />
);

MDSearchableDropdown.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  options: PropTypes.array,
  disabled: PropTypes.bool,
  fullWidth: PropTypes.bool,
  onChange: PropTypes.func,
  onInputChange: PropTypes.func, // Add onInputChange prop type
  required: PropTypes.bool,
};

export default MDSearchableDropdown;
