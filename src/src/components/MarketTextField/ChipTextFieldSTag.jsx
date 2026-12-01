import { Box, TextField, Typography, Chip, InputAdornment } from "@mui/material";
import { Controller } from "react-hook-form";
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

const ChipTextFieldSTag = ({
  name,
  control,
  label,
  required,
  placeholder = "",
  variant = "outlined",
  disabled = false,
  InputProps = {},
  onChange,
  multiline = false,
  rows,
  onChipChange,
  onBeforeChipDelete, 
  value,
}) => {
  const [chips, setChips] = useState(Array.isArray(value) ? value : []);
  const [inputValue, setInputValue] = useState("");

  // Sync form value to internal component state
  useEffect(() => {
    setChips(value || []);
  }, [value]);

  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.value.trim()) {
      e.preventDefault();
      const newChip = e.target.value.trim();
      if (!chips.includes(newChip)) {
        const updatedChips = [...chips, newChip];
        setChips(updatedChips);
      }
      setInputValue('');
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      const newChip = inputValue.trim();
      if (!chips.includes(newChip)) {
        const updatedChips = [...chips, newChip];
        setChips(updatedChips);
      }
      setInputValue('');
    }
  };

  const handleDelete = (chipToDelete) => async () => {
    const shouldDelete = onBeforeChipDelete 
      ? await onBeforeChipDelete(chipToDelete)
      : true;

    if (shouldDelete) {
      setChips((chips) => chips.filter((chip) => chip !== chipToDelete));
    }
  };


useEffect(() => {
  if (onChipChange) {
    onChipChange(chips);
  }
}, [chips]);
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
  defaultValue={[]} // to Make always an array
  render={({ field, fieldState: { error } }) => {
    const handleKeyDown = (e) => {
      if ((e.key === "Enter" || e.key === " ") && inputValue.trim()) {
        e.preventDefault();
        const newChip = inputValue.trim();
        if (!chips.includes(newChip)) {
          const updatedChips = [...chips, newChip];
          setChips(updatedChips);
          field.onChange(updatedChips); 
          onChipChange?.(updatedChips); 
        }
        setInputValue("");
      }
    };

    const handleBlur = () => {
      if (inputValue.trim()) {
        const newChip = inputValue.trim();
        if (!chips.includes(newChip)) {
          const updatedChips = [...chips, newChip];
          setChips(updatedChips);
          field.onChange(updatedChips);
          onChipChange?.(updatedChips);
        }
        setInputValue("");
      }
    };

    const handleDelete = async (chipToDelete) => {
      const shouldDelete = onBeforeChipDelete ? await onBeforeChipDelete(chipToDelete) : true;
      if (shouldDelete) {
        const updated = chips.filter((chip) => chip !== chipToDelete);
        setChips(updated);
        field.onChange(updated);
        onChipChange?.(updated);
      }
    };

    return (
      <TextField
        {...field}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)} 
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={placeholder}
        variant={variant}
        fullWidth
        error={!!error}
        helperText={error?.message}
        disabled={disabled}
        multiline={multiline}
        rows={rows}
        InputProps={{
          ...InputProps,
          startAdornment: (
            <InputAdornment position="start">
              {chips.map((chip, index) => (
                <Chip
                  key={index}
                  label={chip}
                  onDelete={() => handleDelete(chip)}
                  sx={{ marginRight: 1 }}
                />
              ))}
            </InputAdornment>
          ),
        }}
        sx={{
          ".MuiOutlinedInput-root": {
            borderRadius: "8px",
            mt: label ? 1 : 0,
            color: "black",
            height: multiline ? "auto" : "36px",
            fontSize: "0.875rem",
            backgroundColor: disabled ? "#f0f0f0" : "inherit",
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
      />
    );
  }}
/>
    </Box>
  );
};

ChipTextFieldSTag.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  variant: PropTypes.string,
  disabled: PropTypes.bool,
  InputProps: PropTypes.object,
  value: PropTypes.array, // controlled array of chips
  onChange: PropTypes.func,
  multiline: PropTypes.bool,
  rows: PropTypes.number,
  onChipChange: PropTypes.func,
  onBeforeChipDelete: PropTypes.func,
};

export default ChipTextFieldSTag;
