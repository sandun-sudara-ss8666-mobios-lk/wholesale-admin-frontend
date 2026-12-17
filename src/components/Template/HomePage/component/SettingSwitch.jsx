import {Box, Divider, Switch, Typography} from "@mui/material";
import PropTypes from "prop-types";

const SettingSwitch = ({
                           label,
                           checked,
                           onChange,
                       }) => {
    return (
        <Box
            sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                px: 1,
                py: 0.5,
                mb:1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
            }}
        >
            <Typography variant="body1" sx={{ minWidth: 0 }}>
                {label}
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                }}
            >
                <Divider
                    orientation="vertical"
                    flexItem
                />

                <Switch
                    checked={checked}
                    onChange={onChange}
                />
            </Box>
        </Box>
    )
}

SettingSwitch.propTypes = {
    label: PropTypes.string.isRequired,
    checked: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default SettingSwitch;