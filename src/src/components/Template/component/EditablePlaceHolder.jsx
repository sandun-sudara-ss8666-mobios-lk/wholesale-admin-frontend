import {Box, IconButton, TextField} from "@mui/material";
import {Restore} from "@mui/icons-material";
import {useTheme} from "@mui/material/styles";

const EditablePlaceHolder = ({isEditMode, value, filed, handelChangeText, handleRestoreDefault}) => {
    const theme = useTheme()
    return (
        isEditMode ?
            <Box sx={{display: "flex", flexDirection: 'row'}}>
                <TextField
                    value={value}
                    onChange={(e) =>
                        handelChangeText(filed, e.target.value)
                    }
                    fullWidth
                    variant="standard"
                    placeholder="Edit Placeholder"
                    sx={{
                        mt: 1,
                        mb: 1,
                        "& .MuiInputBase-input": {
                            fontSize: "0.75rem",
                            color: theme.palette.text.secondary,
                        },
                    }}
                />
                <IconButton
                    sx={{ml: 1.5}}
                    onClick={() =>
                        handleRestoreDefault(filed)
                    }
                >
                    <Restore/>
                </IconButton>
            </Box>
            : null
    )
}

export default EditablePlaceHolder;