import EmailIcon from "@mui/icons-material/Email";
import {Avatar, Box, Paper, Typography, useTheme} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";

const ContactSection = ({type, value, selectedColorPalette}) => {
    const renderIcon = () => {
        switch (type) {
            case "phone":
                return <PhoneIcon sx={{fontSize: 30, color: "#5a4747"}}/>;
            case "email":
                return <EmailIcon sx={{fontSize: 30, color: "#5a4747"}}/>;
            case "address":
                return <LocationOnIcon sx={{fontSize: 30, color: "#5a4747"}}/>;
            default:
                return null;
        }
    };

    const label =
        type === "phone"
            ? "Phone Number"
            : type === "email"
                ? "E-mail"
                : "Address";

    return (
        <>
            <Paper
                elevation={1}
                sx={{
                    p: 2.5,
                    borderRadius: "18px",
                    display: "flex",
                    alignItems: "center",
                    border: `1px solid ${selectedColorPalette?.secondary}`,
                    gap: 2,
                }}
            >
                <Avatar
                    sx={{
                        background:selectedColorPalette?.secondary,
                        width: 45,
                        height: 45,
                    }}
                >
                    {renderIcon()}
                </Avatar>

                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                        sx={{ fontSize: "0.9rem", color: "#888", textTransform: "uppercase" }}
                    >
                        {label}
                    </Typography>
                    <Typography sx={{ fontWeight: 600, fontSize: "1.1rem", color: "#333", overflowWrap: "anywhere" }}>
                        {value || "Not provided"}
                    </Typography>
                </Box>
            </Paper>

        </>
    )
}
export default ContactSection;