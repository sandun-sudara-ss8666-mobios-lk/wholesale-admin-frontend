import PropTypes from "prop-types";
import { Box, TextField, Typography } from "@mui/material";

const MDateField = ({
  name,
  label,
  value,
  onChange,
  placeholder = "",
  variant = "outlined",
  disableMax = false,
  inputProps = {},
}) => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "start",
      flexDirection: "column",
      alignItems: "start",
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
      </Typography>
    )}

    <Box sx={{ position: "relative", width: "100%" }}>
      <TextField
        name={name}
        type="date"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        variant={variant}
        fullWidth
        error={false}
        helperText=""
        sx={{
          mt: 1,
          ".MuiOutlinedInput-root": {
            borderRadius: "6px",
            color: "black",
            height: '36px',
            fontSize: '0.875rem',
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
        inputProps={{
          ...(!disableMax && { max: new Date().toISOString().split('T')[0] }),
          ...inputProps,
        }}
      />
    </Box>
  </Box>
);

MDateField.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  disableMax: PropTypes.bool,
  inputProps: PropTypes.object,
};

export default MDateField;
