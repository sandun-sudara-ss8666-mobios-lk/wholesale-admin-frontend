import PropTypes from 'prop-types';
import { FormControl, Select, MenuItem, Box, Typography, FormHelperText } from '@mui/material';
import { Controller } from 'react-hook-form';

const MDropDown = ({
  control,
  name,
  options,
  label,
  placeholder,
  fullWidth = false,
  required = false,
  onChange: handleChange, // Allows external change handling
}) => (
  <Controller
    name={name}
    control={control}
    render={({ field, fieldState: { error } }) => (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'start',
          flexDirection: 'column',
          alignItems: 'start',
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
          <Select
            {...field}
            value={field.value || ''}
            onChange={(event) => {
              const selectedValue = options.find(option => option.value === event.target.value);
              field.onChange(selectedValue?.value || event.target.value);
              if (handleChange) handleChange(event); // Notify parent component
            }}
            displayEmpty
            sx={{
              height: 36,
              fontSize: '0.875rem',
              '.MuiOutlinedInput-root': {
                borderRadius: '8px',
                color: 'black',
                '& .MuiInputBase-input': {
                  height: '8px',
                  paddingTop: '4px',
                  paddingBottom: '4px',
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'black',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'black',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'black',
                },
              },
              '.MuiInputLabel-root': {
                color: 'black',
              },
              '.MuiSelect-icon': {
                color: 'black',
              },
            }}
            renderValue={(selected) => {
              const selectedOption = options.find(option => option.value === selected);
              return selectedOption?.label || <span style={{ color: '#999999' }}>{placeholder}</span>;
            }}
          >
            {options.map((option) => (
              <MenuItem
                key={option.id || option.value}
                value={option.value}
                style={{ color: 'black', fontSize: '0.875rem' }}
              >
                {option.label}
              </MenuItem>
            ))}
          </Select>
          {error && (
            <FormHelperText error>{error.message}</FormHelperText>
          )}
        </FormControl>
      </Box>
    )}
  />
);

MDropDown.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  options: PropTypes.array.isRequired,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  fullWidth: PropTypes.bool,
  required: PropTypes.bool,
  onChange: PropTypes.func,
};

export default MDropDown;
