import {Box, Typography} from "@mui/material";
import BizLogo from "../../assets/images/BizLogo.svg";

const MainFooter = () => {
    return (
        <Box sx={{
            backgroundColor: '#2d2d2d',
            py: '1rem',
            color: 'white',
            position: 'absolute',
            bottom: 0,
            width: '100%'
        }}>
            <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: { xs: 1, sm: 2 },
                maxWidth: '1200px',
                margin: '0 auto',
                px: { xs: 2, md: 0 },
                textAlign: { xs: 'center', sm: 'left' }
            }}>
                <Typography variant="body2">
                    © {new Date().getFullYear()} Biz-Buddy. All Rights Reserved.
                </Typography>
                <img src={BizLogo} alt="BizLogo" style={{height: '30px'}}/>
            </Box>
        </Box>
    )

}
export default MainFooter;