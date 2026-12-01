import PropTypes from "prop-types";
import {
  FormControl,
  Select,
  MenuItem,
  Box,
  Typography,
  FormHelperText,
  Chip,
  Checkbox,
  ListItemText,
} from "@mui/material";
import { Controller } from "react-hook-form";
import CloseIcon from "@mui/icons-material/Close";

const MultipleValuesCheckmarksDropDown = ({
  control,
  name,
  options,
  label,
  placeholder,
  fullWidth = false,
  required = false,
  disabled = false,
  setSelectedValues,
  onBeforeChipDelete,
  maxSelection = 4,
  disabledOptions = [],
  error: customError,
  helperText: customHelperText,
}) => (
  <Controller
    name={name}
    control={control}
    render={({ field, fieldState: { error } }) => {
      const isError = Boolean(error || customError);
      const errorMessage = error?.message || customHelperText;
      const selectedValues = Array.isArray(field.value) ? field.value : [];

      const handleChipDelete = async (event, valueToRemove) => {
        event.stopPropagation();

        const shouldDelete = onBeforeChipDelete
          ? await onBeforeChipDelete(valueToRemove)
          : true;

        if (shouldDelete) {
          const updatedValues = selectedValues.filter(
            (v) => v !== valueToRemove
          );
          field.onChange(updatedValues);
          setSelectedValues?.(updatedValues);
        }
      };

      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "start",
            flexDirection: "column",
            alignItems: "start",
            width: fullWidth ? "100%" : "auto",
          }}
        >
          {label && (
            <Typography
              variant="subtitle2"
              fontWeight={400}
              color="#000"
              sx={{ fontSize: "0.875rem" }}
            >
              {label}
              {required && (
                <Typography component="span" color="error">
                  {" "}
                  *
                </Typography>
              )}
            </Typography>
          )}
          <FormControl
            fullWidth={fullWidth}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              mt: label ? 1 : 0,
              flexWrap: "wrap",
              backgroundColor: disabled ? "#f0f0f0" : "inherit",
            }}
            error={isError}
            disabled={disabled}
          >
            <Select
              {...field}
              displayEmpty
              multiple
              value={selectedValues}
              onChange={(e) => {
                const newValues = e.target.value;
                if (newValues.length <= maxSelection) {
                  field.onChange(newValues);
                  setSelectedValues?.(newValues);
                }
              }}
              renderValue={(selected) => {
                if (selected.length === 0) {
                  return (
                    <span style={{ color: "#999999" }}>{placeholder}</span>
                  );
                }
                return (
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      maxHeight: "60px",
                      overflowY: "auto",
                    }}
                  >
                    {selected.map((value) => {
                      const option = options.find((opt) => opt.value === value);
                      return (
                        <Chip
                          key={value}
                          label={option ? option.label : value}
                          deleteIcon={<CloseIcon />}
                          onDelete={(event) => handleChipDelete(event, value)}
                          onMouseDown={(event) => event.stopPropagation()}
                          sx={{ margin: "2px" }}
                        />
                      );
                    })}
                  </Box>
                );
              }}
              sx={{
                height: "36px",
                fontSize: "0.875rem",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: isError ? "#d32f2f" : "black",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: isError ? "#d32f2f" : "black",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: isError ? "#d32f2f" : "black",
                },
                "&.Mui-error .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#d32f2f",
                },
                ".MuiOutlinedInput-root": {
                  borderRadius: "8px",
                  color: "black",
                  "& .MuiInputBase-input": {
                    height: "8px",
                    paddingTop: "4px",
                    paddingBottom: "4px",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: isError ? "#d32f2f" : "black",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: isError ? "#d32f2f" : "black",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: isError ? "#d32f2f" : "black",
                  },
                  "&.Mui-error .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#d32f2f",
                  },
                },
                ".MuiInputLabel-root": {
                  color: "black",
                },
                ".MuiSelect-icon": {
                  color: "black",
                },
              }}
            >
              {/* {options.map((option) => {
                const isIslandWideSelected =
                  selectedValues.includes("island_wide");
                const isOtherDistrictSelected = selectedValues.some(
                  (val) => val !== "island_wide"
                );

                const shouldDisable =
                  disabledOptions.includes(option.value) ||
                  (isIslandWideSelected && option.value !== "1") ||
                  (isOtherDistrictSelected && option.value === "1") ||
                  (selectedValues.length >= maxSelection &&
                    !selectedValues.includes(option.value)); */}
              {options.map((option) => {
                const islandWideLabel = "Island Wide";
                const isIslandWideSelected = selectedValues.some((val) => {
                  const selectedOption = options.find(
                    (opt) => opt.value === val
                  );
                  return selectedOption?.label === islandWideLabel;
                });

                const isOtherDistrictSelected = selectedValues.some((val) => {
                  const selectedOption = options.find(
                    (opt) => opt.value === val
                  );
                  return selectedOption?.label !== islandWideLabel;
                });

                const isOptionIslandWide = option.label === islandWideLabel;

                const shouldDisable =
                  (isIslandWideSelected && !isOptionIslandWide) ||
                  (isOtherDistrictSelected && isOptionIslandWide) ||
                  (selectedValues.length >= maxSelection &&
                    !selectedValues.includes(option.value)) ||
                  disabledOptions.includes(option.value);

                return (
                  <MenuItem
                    key={option.value}
                    value={option.value}
                    disabled={shouldDisable}
                    style={{ color: "black", fontSize: "0.875rem" }}
                  >
                    <Checkbox
                      checked={selectedValues.indexOf(option.value) > -1}
                      size="small"
                      sx={{ padding: 0, marginRight: "4px" }}
                    />
                    <ListItemText primary={option.label} />
                  </MenuItem>
                );
              })}
            </Select>
            {isError && errorMessage && (
              <FormHelperText error sx={{ ml: 0.5, mt: 0.5 }}>
                {errorMessage}
              </FormHelperText>
            )}
          </FormControl>
        </Box>
      );
    }}
  />
);

MultipleValuesCheckmarksDropDown.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  fullWidth: PropTypes.bool,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  setSelectedValues: PropTypes.func,
  onBeforeChipDelete: PropTypes.func,
  maxSelection: PropTypes.number,
  disabledOptions: PropTypes.arrayOf(PropTypes.string),
  error: PropTypes.bool,
  helperText: PropTypes.node,
};

export default MultipleValuesCheckmarksDropDown;
