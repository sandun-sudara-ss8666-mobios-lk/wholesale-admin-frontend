import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PropTypes from 'prop-types';

const MSearchField = ({ value, onChange, label, placeholder, fullWidth = false }) => {
  return (
    <TextField
      label={label}
      variant="outlined"
      value={value}
      onChange={onChange}
      fullWidth={fullWidth}
      sx={{
        '.MuiOutlinedInput-root': {
          borderRadius: '8px',
          color: 'black',
          height: '36px',
          fontSize: '0.875rem', // Set the font size for the input text
          '& .MuiInputBase-input': {
            height: '100%',
            paddingTop: '4px',
            paddingBottom: '4px',
            fontSize: '0.875rem', // Ensure the input text font size matches
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
          },
        },
        '.MuiInputLabel-root': {
          color: 'black',
          fontSize: '0.875rem', // Set the font size for the label
        },
        '.MuiSelect-icon': {
          color: 'black',
        },
      }}
      placeholder={placeholder}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
      }}
    />
  );
};
MSearchField.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
  fullWidth: PropTypes.bool,
};

export default MSearchField;