import { Box, TextField, Typography } from "@mui/material";
import { Controller } from "react-hook-form";
import PropTypes from 'prop-types';
import { NumericFormat } from 'react-number-format';

const FormattedNumberInputTextField = ({
  name,
  control,
  label,
  required,
  placeholder = "",
  variant = "outlined",
  disabled = false,
  InputProps = {},
  value,
}) => (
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
        sx={{ fontSize: '0.875rem' }}
      >
        {label} {required && <Typography component="span" color="error">*</Typography>}
      </Typography>
    )}
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <NumericFormat
          {...field}
          customInput={TextField}
          placeholder={placeholder}
          variant={variant}
          fullWidth
          error={!!error}
          helperText={error?.message}
          disabled={disabled}
          InputProps={InputProps}
          value={value !== undefined ? value : field.value}
          onValueChange={(values) => {
            const numericValue = parseFloat(values.value.replace(/,/g, ''));
            field.onChange(numericValue); // Send as number (1111111)
          }}
          thousandSeparator=","
          decimalSeparator="."
          allowNegative={false}
          sx={{
            ".MuiOutlinedInput-root": {
              borderRadius: "8px",
              mt: label ? 1 : 0,
              color: "black",
              height: '36px',
              fontSize: '0.875rem',
              backgroundColor: disabled ? '#f0f0f0' : 'inherit',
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

FormattedNumberInputTextField.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  disabled: PropTypes.bool,
  InputProps: PropTypes.object,
  value: PropTypes.any,
  onChange: PropTypes.func,
};

export default FormattedNumberInputTextField;