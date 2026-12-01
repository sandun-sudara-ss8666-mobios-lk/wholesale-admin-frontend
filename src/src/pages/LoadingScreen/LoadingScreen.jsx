import { Box, } from '@mui/material';
import { CircularProgress } from '@mui/joy';
import theme from '../../theme/components';

function LoadingScreen() {
  return (
    <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        bgcolor: theme.palette.background.default,
        }}>
        <CircularProgress 
            sx={{
                "--CircularProgress-size": "100px",
                "--CircularProgress-trackThickness": "8px",
                "--CircularProgress-progressThickness": "8px"
            }}
        />
    </Box>
  )
}

export default LoadingScreen
