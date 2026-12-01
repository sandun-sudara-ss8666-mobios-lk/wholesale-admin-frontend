import {Box, TextField, Typography} from "@mui/material";
import {Controller} from "react-hook-form";
import PropTypes from "prop-types";
import {useSelector} from "react-redux";
import {forwardRef, useEffect, useRef} from "react";

const EditTextField = forwardRef(
  (
    {
      name,
      control,
      label,
      required,
      placeholder = "",
      variant = "outlined",
      isBlueborder,
      disabled = false,
      InputProps = {},
      value,
      onChange,
      multiline = false,
      rows,
      autoComplete = "off",
    },
    ref
  ) => {
    const selectedColorPalette = useSelector(
        (state) => state.basic.selectedPalette
    );
    const inputRef = useRef(null);

  // Maintain cursor position during re-renders
  useEffect(() => {
    if (inputRef.current) {
      const cursorPosition = inputRef.current.selectionStart;
      inputRef.current.setSelectionRange(cursorPosition, cursorPosition);
    }
  }, [value]);

    // Common TextField props
    const commonTextFieldProps = {
      autoComplete,
      placeholder,
      variant,
      fullWidth: true,
      disabled,
      InputProps,
      multiline,
      rows,
      sx: {
        ".MuiOutlinedInput-root": {
          borderRadius: "8px",
          mt: label ? 1 : 0,
          color: "black",
          height: multiline ? "auto" : "36px",
          fontSize: "12px",
          backgroundColor: disabled
            ? "#BFDBDF"
            : selectedColorPalette.background,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: isBlueborder
              ? "#2FB6CE"
              : disabled
              ? "#6DCBDC"
              : selectedColorPalette.primary,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: isBlueborder
              ? "#2FB6CE"
              : disabled
              ? "#6DCBDC"
              : selectedColorPalette.primary,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: isBlueborder
              ? "#2FB6CE"
              : selectedColorPalette.primary,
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
      },
      InputLabelProps: {
        style: { color: "#000000" },
      },
      inputRef: ref || inputRef,
    };

    const labelComponent = label && (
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
    );

    // If control is provided, render as a controlled field with react-hook-form
    if (control) {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "start",
            flexDirection: "column",
            alignItems: "start",
            width: "100%",
            mb: 2,
          }}
        >
          {labelComponent}
          <Controller
            control={control}
            name={name}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                {...commonTextFieldProps}
                error={!!error}
                helperText={error?.message}
              />
            )}
          />
        </Box>
      );
    }

    // If control is not provided, render as a regular TextField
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
        {labelComponent}
        <TextField
          name={name}
          {...commonTextFieldProps}
          value={value}
          onChange={onChange}
          inputRef={ref}
        />
      </Box>
    );
  }
);

EditTextField.propTypes = {
  name: PropTypes.string,
  control: PropTypes.object,
  label: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  isBlueborder: PropTypes.bool,
  disabled: PropTypes.bool,
  InputProps: PropTypes.object,
  value: PropTypes.any,
  onChange: PropTypes.func,
  multiline: PropTypes.bool,
  rows: PropTypes.number,
  autoComplete: PropTypes.string,
};

EditTextField.displayName = "EditTextField";

export default EditTextField;
