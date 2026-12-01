import {Box, Button, IconButton, TextField, Tooltip} from "@mui/material";
import {Restore} from "@mui/icons-material";

const EditableButton = ({isEdit, value, handelValueChange, variant, selectedColorPalette, handleRestoreDefault, sx = {}}) => {
    return isEdit ? (
        <Box sx={{
            display: "flex",
            width: "100%",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
        }}>
            <TextField
                onChange={handelValueChange}
                value={value}
                fullWidth
                size="small"
                inputProps={{style: {textAlign: "center"}}}
                sx={{
                    flex: 1,
                    minWidth: 0,
                    "& .MuiInputBase-root": {
                        minHeight: sx?.minHeight || 44,
                        borderRadius: sx?.borderRadius || "4px",
                        fontFamily: sx?.fontFamily,
                        fontSize: sx?.fontSize,
                        fontWeight: sx?.fontWeight,
                        fontStyle: sx?.fontStyle,
                        backgroundColor: sx?.backgroundColor === "transparent" ? "#fff" : sx?.backgroundColor,
                    },
                    "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: selectedColorPalette?.primary || sx?.borderColor || "#4EC25C",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: selectedColorPalette?.primary || sx?.borderColor || "#4EC25C",
                    },
                    "& .MuiInputBase-input": {
                        py: 1,
                    },
                }}
            />
            <Tooltip title="Restore Default">
                <IconButton
                    onClick={handleRestoreDefault}
                    sx={{flexShrink: 0}}
                >
                    <Restore/>
                </IconButton>
            </Tooltip>
        </Box>
    ) : (
        <Button variant={variant} fullWidth sx={sx}>{value}</Button>
    );
};

export default EditableButton;
