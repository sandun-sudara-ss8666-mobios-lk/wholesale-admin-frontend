import {Box, Button, FormHelperText, TextField, Typography} from "@mui/material";
import PropTypes from "prop-types";
import {Controller} from "react-hook-form";

const UploadButtonWithTextField = ({ label, required, onFileChange, name, control }) => {
  return (
    <Controller
      name={name}
      control={control}
      rules={{ required: required ? "File is required" : false }}
      render={({field, fieldState: {error}}) => {
          // Get file name from field.value
          let fileName = "";
          if (field.value instanceof File) {
              fileName = field.value.name;
          } else if (typeof field.value === "string") {
              // If value is a string (URL), show last part as file name
              fileName = field.value.split("/").pop();
          }
          return (
              <Box sx={{display: "flex", flexDirection: "column", gap: 1, width: "100%",}}>
                  {/* Label */}
                  <Typography
                      variant="subtitle2"
                      fontWeight={400}
                      color="#000"
                      sx={{fontSize: '0.875rem'}}
                  >
                      {label} {required && <Typography component="span" color="error">*</Typography>}
                  </Typography>

                  {/* File Input and Button */}
                  <Box sx={{display: "flex", alignItems: "center", gap: 0.5}}>
                      <TextField
                          variant="outlined"
                          size="small"
                          value={fileName}
                          placeholder="Choose file"
                          InputProps={{
                              readOnly: true, // Make the text field non-editable
                          }}
                          sx={{
                              flex: 1,
                              minWidth: 0,
                              ".MuiOutlinedInput-root": {
                                  height: 36,
                                  fontSize: '0.875rem',
                                  borderRadius: "8px",
                              },
                          }}
                      />
                      <Button
                          variant="contained"
                          component="label"
                          sx={{textTransform: "none", height: 36, width: {xs: 88, sm: 100}, flexShrink: 0, borderRadius: "8px"}}
                      >
                          Upload
                          <input
                              type="file"
                              hidden
                              onChange={(e) => {
                                  const file = e.target.files[0] || null;
                                  if (onFileChange) onFileChange(file);
                                  field.onChange(file); // pass only File object to react-hook-form
                              }}
                          />
                      </Button>
                  </Box>
                  {/* Display error message */}
                  {error && (
                      <FormHelperText error>{error.message}</FormHelperText>
                  )}
              </Box>
          );
      }}
    />
  );
};

UploadButtonWithTextField.propTypes = {
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  onFileChange: PropTypes.func,
  name: PropTypes.string.isRequired, // Added 'name' prop for React Hook Form control
  control: PropTypes.object.isRequired, // Added 'control' prop for React Hook Form
};

export default UploadButtonWithTextField;