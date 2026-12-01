import {Box, IconButton, TextField, Tooltip} from "@mui/material";
import {Restore} from "@mui/icons-material";
import {useTheme} from "@mui/material/styles";

const EditableTextFiled = ({isEditMode, field, value, handleTextChange, handleRestoreDefault, InputProps, tempTextContent, ...rest}) => {
    const theme = useTheme()

    return (
        isEditMode ? (
            <Box sx={{display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between"}}>
                <TextField
                    value={value}
                    onChange={(e) =>
                        handleTextChange(field, e.target.value)
                    }
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{
                        mt: 1,
                        mb: 1,
                        width: "100%",
                        "& .MuiInputBase-input": {
                            fontSize: "0.75rem",
                            color: theme.palette.text.secondary,
                        },
                    }}
                />
                <Tooltip title="Restore Default">
                    <IconButton
                        onClick={() => handleRestoreDefault(field)}
                        sx={{ml: 1}}
                    >
                        <Restore/>
                    </IconButton>
                </Tooltip>
            </Box>) : (
            <TextField
                variant="outlined"
                placeholder={value}
                fullWidth
                InputProps={InputProps}
                {...rest}
            />
        )
    )

}

export default EditableTextFiled;