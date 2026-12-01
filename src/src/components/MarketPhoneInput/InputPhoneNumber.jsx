import React from "react";
import {Box, Typography} from "@mui/material";
import "react-phone-input-2/lib/style.css";
import PhoneInput from "react-phone-input-2";
import PropTypes from "prop-types";

const InputPhoneNumber = React.forwardRef(
    (
        {
            defaultCountry = "lk",
            label,
            required,
            value,
            onChange,
            onBlur,
            error, // This might be a string OR a React Hook Form object
        },
        ref
    ) => {
        // 1. Keep your internal validation function
        const validatePhoneNumber = (value) => {
            const trimmedValue = value?.trim() || "";
            if (trimmedValue === "" || trimmedValue === "94") {
                return "";
            }
            const isValid = /^94[0-9]{9}$/.test(trimmedValue);
            if (!isValid) {
                return "Invalid phone number. Must be +94 followed by 9 digits.";
            }
            return "";
        };

        const externalErrorMessage = typeof error === 'object' ? error?.message : error;
        let internalError = "";
        if (value) internalError = validatePhoneNumber(value);

        // Final error to display (Priority: External/Schema > Internal)
        const finalError = externalErrorMessage || internalError;

        const handleInputRef = (el) => {
            if (typeof ref === "function") {
                ref(el);
            } else if (ref && typeof ref === "object") {
                ref.current = el;
            }
        };

        return (
            <Box sx={{display: "flex", flexDirection: "column", width: "100%"}}>
                {label && (
                    <Typography
                        variant="subtitle2"
                        fontWeight={400}
                        color="#000"
                        sx={{fontSize: "0.875rem", marginBottom: 1}}
                    >
                        {label} {required && <Typography component="span" color="error">*</Typography>}
                    </Typography>
                )}
                <PhoneInput
                    country={defaultCountry}
                    value={value || ""}
                    onChange={onChange}
                    onBlur={onBlur}
                    inputProps={{
                        name: "phone",
                        id: "phone-input",
                        required: required,
                        placeholder: "Enter Phone Number",
                        ref: handleInputRef,
                    }}
                    inputStyle={{
                        width: "100%",
                        height: "36px",
                        paddingLeft: "65px",
                        borderRadius: "8px",
                        // Check if finalError (which is a string) has content
                        border: `1px solid ${finalError ? "red" : "#ccc"}`,
                        color: "black",
                    }}
                    buttonStyle={{
                        position: "absolute",
                        top: "0",
                        left: "0",
                        height: "36px",
                        width: "60px",
                        borderRadius: "8px 0 0 8px",
                        border: "1px solid #ccc",
                        background: "#fff",
                    }}
                    containerStyle={{
                        position: "relative",
                        width: "100%",
                    }}
                />
                {/* Always render finalError as a string */}
                {finalError && (
                    <Typography color="error" sx={{fontSize: "0.75rem", marginTop: "4px"}}>
                        {finalError}
                    </Typography>
                )}
            </Box>
        );
    }
);

InputPhoneNumber.propTypes = {
    defaultCountry: PropTypes.string,
    label: PropTypes.string,
    required: PropTypes.bool,
    value: PropTypes.string,
    onChange: PropTypes.func,
    onBlur: PropTypes.func,
    error: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};

InputPhoneNumber.displayName = "InputPhoneNumber";

export default InputPhoneNumber;