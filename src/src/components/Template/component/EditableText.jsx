import {useSelector} from "react-redux";
import {Box, IconButton, TextField, Tooltip, Typography} from "@mui/material";
import {Restore} from "@mui/icons-material";
import PropTypes from "prop-types";

const EditableText = ({
                          field,
                          value = "",
                          variant = "subtitle2",
                          sx = {},
                          multiline = false,
                          isEditMode = false,
                          handleTextChange = () => {},
                          handleRestoreDefault = () => {},
                      }) => {
    const selectedColorPalette = useSelector(
        (state) => state.basic.selectedPalette
    );

    if (isEditMode) {
        return (
            <Box sx={{
                display: "flex",
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: "center",
                width: "100%",
                mb: 1
            }}>
                <TextField
                    value={value}
                    onChange={(e) => handleTextChange(field, e.target.value)}
                    variant="outlined"
                    size="small"
                    multiline={multiline}
                    rows={multiline ? 2 : 1}
                    fullWidth
                    sx={{
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "8px",
                            fontSize: sx.fontSize || "inherit",
                            fontWeight: sx.fontWeight || "inherit",
                            fontFamily: sx.fontFamily || "inherit",
                            textAlign: sx.textAlign || "inherit",
                            backgroundColor: "transparent",
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: selectedColorPalette?.primary || "#4EC25C",
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: selectedColorPalette?.primary || "#4EC25C",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                borderColor: selectedColorPalette?.primary || "#4EC25C",
                            },
                        },
                        "& .MuiInputBase-input": {
                            height: "auto",
                            color: `${sx.color} !important`,
                            WebkitTextFillColor: `${sx.color} !important`,
                        },
                        "& textarea.MuiInputBase-input": {
                            color:`${sx.color} !important`,
                        },
                    }}
                />
                <Tooltip title="Restore Default">
                    <IconButton
                        onClick={() => handleRestoreDefault(field)}
                        sx={{ ml: 1 }}
                    >
                        <Restore />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    }

    return (
        <Typography variant={variant} sx={sx}>
            {value}
        </Typography>
    );
};

EditableText.propTypes = {
    field: PropTypes.string.isRequired,
    value: PropTypes.string,
    variant: PropTypes.string,
    sx: PropTypes.object,
    multiline: PropTypes.bool,
    isEditMode: PropTypes.bool,
    tempTextContent: PropTypes.object,
    handleTextChange: PropTypes.func,
    handleRestoreDefault: PropTypes.func,
};

export default EditableText;