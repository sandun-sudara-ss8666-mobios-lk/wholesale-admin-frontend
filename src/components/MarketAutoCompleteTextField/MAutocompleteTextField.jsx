// import { Box, TextField, Typography, Autocomplete } from "@mui/material";
// import { Controller } from "react-hook-form";
// import PropTypes from 'prop-types';

// const MAutocompleteTextField = ({
//   name,
//   control,
//   label,
//   required,
//   placeholder = "",
//   options,
//   getOptionLabel,
//   error,
//   helperText,
// }) => (
//   <Box
//     sx={{
//       display: "flex",
//       justifyContent: "start",
//       flexDirection: "column",
//       alignItems: "start",
//       width: "100%",
//     }}
//   >
//     {label && (
//       <Typography
//         variant="subtitle2"
//         fontWeight={400}
//         color="#000"
//         sx={{ fontSize: '0.875rem' }}
//       >
//         {label} {required && <Typography component="span" color="error">*</Typography>}
//       </Typography>
//     )}
//     <Controller
//       control={control}
//       name={name}
//       render={({ field, fieldState: { error: fieldError } }) => (
//         <Autocomplete
//           options={options}
//           getOptionLabel={getOptionLabel || ((option) => option || "")}
//           value={field.value || null}
//           fullWidth
//           onChange={(event, newValue) => {
//             field.onChange(newValue || ''); // Set to '' when cleared
//           }}
//           renderInput={(params) => (
//             <TextField
//               {...params}
//               required={required}
//               placeholder={placeholder}
//               error={!!fieldError}
//               helperText={fieldError?.message}
//             />
//           )}
//         />
//       )}
//     />
//   </Box>
// );

// MAutocompleteTextField.propTypes = {
//   name: PropTypes.string.isRequired,
//   control: PropTypes.object.isRequired,
//   label: PropTypes.string,
//   required: PropTypes.bool,
//   placeholder: PropTypes.string,
//   options: PropTypes.array.isRequired,
//   getOptionLabel: PropTypes.func,
//   error: PropTypes.any,
//   helperText: PropTypes.any,
// };

// export default MAutocompleteTextField;

import {Autocomplete, Box, TextField, Typography} from "@mui/material";
import {Controller} from "react-hook-form";
import PropTypes from 'prop-types';

const MAutocompleteTextField = ({
                                    name,
                                    control,
                                    label,
                                    required,
                                    placeholder = "",
                                    options,
                                    getOptionLabel,
                                    onChange,
                                    value, // external controlled option object (e.g., selectedCity)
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
            render={({ field, fieldState: { error: fieldError } }) => {
                // Normalize getOptionLabel
                const getLabel = getOptionLabel || ((option) => option || "");

                // If parent provided an external value (option object), prefer that for display
                let selectedOption = null;
                if (value !== undefined && value !== null) {
                    selectedOption = value;
                } else if (field.value != null && field.value !== "") {
                    if (typeof field.value === 'object') {
                        // If the stored value is already an object, use it
                        selectedOption = field.value;
                    } else {
                        // Try to find an option whose label matches the stored value
                        selectedOption = (options || []).find(opt => String(getLabel(opt)) === String(field.value)) || null;
                    }
                }

                return (
                    <Autocomplete
                        options={options}
                        getOptionLabel={getLabel}
                        value={selectedOption}
                        fullWidth
                        onChange={(event, newValue) => {
                            // Store a primitive (label) in the form state so ShopInformation can expect a string
                            const valueToSet = newValue ? String(getLabel(newValue)) : '';
                            field.onChange(valueToSet);

                            // Also call parent onChange with the full option object so local component state (selectedCity) can be updated
                            if (onChange) onChange(newValue);
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                required={required}
                                placeholder={placeholder}
                                error={!!fieldError}
                                helperText={fieldError?.message}
                                sx={{
                                    ".MuiOutlinedInput-root": {
                                        borderRadius: "8px",
                                        mt: label ? 1 : 0,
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
                            />
                        )}
                    />
                );
            }}
        />
    </Box>
);

MAutocompleteTextField.propTypes = {
    name: PropTypes.string.isRequired,
    control: PropTypes.object.isRequired,
    label: PropTypes.string,
    required: PropTypes.bool,
    placeholder: PropTypes.string,
    options: PropTypes.array.isRequired,
    getOptionLabel: PropTypes.func,
    rules: PropTypes.object,
    onChange: PropTypes.func,
    value: PropTypes.any,
};

export default MAutocompleteTextField;

