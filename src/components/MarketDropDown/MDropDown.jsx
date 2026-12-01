import {
  Box,
  Typography,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  IconButton,
  InputAdornment,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Controller } from "react-hook-form";
import PropTypes from "prop-types";

const MDropDown = ({
                     control,
                     name,
                     options,
                     label,
                     placeholder,
                     fullWidth = false,
                     required = false,
                     onChange,
                     disabled = false,
                     clearable = true,
                   }) => {
  const theme = useTheme();
  const safeOptions = Array.isArray(options) ? options : [];

  return (
      <Controller
          name={name}
          control={control}
          render={({ field, fieldState: { error } }) => {
            const hasValue =
                field.value !== "" &&
                field.value !== null &&
                field.value !== undefined;

            const showClear = clearable && hasValue && !disabled;

            return (
              <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: fullWidth ? "100%" : "auto",
                  }}
              >
                {label && (
                    <Typography variant="subtitle2" fontWeight={400} sx={{ mb: 0.5 }}>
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
                    error={!!error}
                    sx={{
                      backgroundColor: disabled ? "#f0f0f0" : "inherit",
                      borderRadius: "8px",
                    }}
                >
                  <Select
                      {...field}
                      value={field.value ?? ""}
                      disabled={disabled}
                      IconComponent={ExpandMoreIcon}
                      displayEmpty
                      onChange={(event) => {
                        const rawValue = event.target.value;

                        const finalValue =
                            rawValue === 0
                                ? 0
                                : rawValue ?? "";

                        field.onChange(finalValue);
                        onChange?.(finalValue);
                      }}
                      sx={{
                        height: 36,
                        fontSize: "0.875rem",
                        ".MuiOutlinedInput-notchedOutline": {
                          borderColor: theme.palette.primary.main,
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: theme.palette.primary.main,
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: theme.palette.primary.main,
                        },
                        ".MuiSelect-icon": {
                          color: theme.palette.primary.main,
                          right: "10px",
                          ...(showClear && { display: "none" }),
                        },
                      }}
                      renderValue={(selected) => {
                        if (selected === "" || selected === null || selected === undefined || disabled) {
                          return (
                              <span style={{ color: "#999999" }}>
                      {placeholder}
                    </span>
                          );
                        }

                        const option = safeOptions.find(
                            (opt) =>
                                opt.value === selected ||
                                opt.title === selected
                        );

                        return option?.label ?? option?.title ?? "";
                      }}
                      endAdornment={
                          showClear ? (
                              <InputAdornment
                                  position="end"
                                  sx={{ position: "absolute", right: 5 }}
                              >
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      field.onChange("");
                                      onChange?.("");
                                    }}
                                >
                                  <CloseIcon fontSize="small" />
                                </IconButton>
                              </InputAdornment>
                          ) : null
                      }
                  >
                    {safeOptions.map((option) => {
                      const optionValue =
                          option.value === 0
                              ? 0
                              : option.value ?? option.title;

                      return (
                          <MenuItem
                              key={optionValue}
                              value={optionValue}
                              sx={{ fontSize: "0.875rem", color: "black" }}
                          >
                            {option.color && (
                                <Box
                                    sx={{
                                      width: 16,
                                      height: 16,
                                      borderRadius: "50%",
                                      backgroundColor: option.color,
                                      mr: 1,
                                    }}
                                />
                            )}
                            {option.label ?? option.title}
                          </MenuItem>
                      );
                    })}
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
};

MDropDown.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  options: PropTypes.array,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  fullWidth: PropTypes.bool,
  required: PropTypes.bool,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  clearable: PropTypes.bool,
};

export default MDropDown;
