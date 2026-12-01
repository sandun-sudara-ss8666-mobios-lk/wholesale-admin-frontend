import PropTypes from 'prop-types';
import { FormControl, Select, MenuItem, Box, Typography, FormHelperText, Chip } from '@mui/material';
import { Controller } from 'react-hook-form';

const MultipleValuesDropDown = ({
  control,
  name,
  options,
  label,
  placeholder,
  fullWidth = false,
  required = false,
  setSelectedValues,
 // maxSelectionLimit = 10,
  onBeforeChipDelete
}) => (
  <Controller
    name={name}
    control={control}
    render={({ field, fieldState: { error } }) => {
      const selectedValues = Array.isArray(field.value) ? field.value : [];
      const chipHeight = 24; // Height of each chip
      const maxChipsPerRow = 3; // Maximum number of chips per row
      const rowsNeeded = Math.ceil(selectedValues.length / maxChipsPerRow);
      const dynamicHeight = rowsNeeded * chipHeight + 12; // Additional padding


      const handleChipDelete = async (event, valueToRemove) => {
        event.stopPropagation();
        
        // Check for confirmation before deletion
        const shouldDelete = onBeforeChipDelete 
          ? await onBeforeChipDelete(valueToRemove)
          : true;

        if (shouldDelete) {
          const updatedValues = selectedValues.filter((v) => v !== valueToRemove);
          field.onChange(updatedValues);
          setSelectedValues(updatedValues);
        }
      };
      

      return (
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
              sx={{ fontSize: '0.875rem' }} // Reduced font size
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
              displayEmpty
              multiple
              value={selectedValues}  // Array of strings (attribute IDs)
              onChange={(e) => {
                const newValues = e.target.value;
                field.onChange(newValues);
                setSelectedValues(newValues); // Notify parent component
              }}
              renderValue={(selected) => {
                if (selected.length === 0) {
                  return <span style={{ color: '#999999' }}>{placeholder}</span>;
                }
                return (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', maxHeight: '100px', overflowY: 'auto' }}>
                    {selected.map((value) => {
                      const option = options.find((opt) => opt.value === value);
                      return (
                        <Chip
                          key={value}
                          label={option ? option.label : value}
                          onDelete={(event) => handleChipDelete(event, value)}
                          onMouseDown={(event) => event.stopPropagation()}
                          sx={{ margin: '2px' }}
                        />
                      );
                    })}
                  </Box>
                );
              }}
              sx={{
                height: selectedValues.length > 0 ? dynamicHeight : 36,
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
            >
              {options.map((option) => (
                <MenuItem
                  key={option.value}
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
      );
    }}
  />
);

MultipleValuesDropDown.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  fullWidth: PropTypes.bool,
  required: PropTypes.bool,
  setSelectedValues: PropTypes.func,
  maxSelectionLimit: PropTypes.number,
  onBeforeChipDelete: PropTypes.func,
};

export default MultipleValuesDropDown;