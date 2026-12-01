import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Forbidden from '../../assets/images/403.png'
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useUserRole } from '../../hooks/useUserData'

export default function ForbiddenView() {

  const navigate = useNavigate();
  const userRole = useUserRole();

  const handlegoback = () => {
    navigate(userRole === 'Admin' ? '/adminlogin' : '/');
  };  

  return (
    <Container sx={{ height: '100vh', padding: 0 }}>
      <Box
        sx={{
          py: 5,
          pt: 6,
          maxWidth: 640,
          mx: 'auto',
          display: 'flex',
          textAlign: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: 'white',
          overflow: 'hidden',
        }}
      >
        <Typography variant="h3" sx={{ mb: 3, color: 'black' }}>
        Oops! Forbidden access to this page.
        </Typography>

        <Typography sx={{ color: 'text.secondary' }}>
        You may not have the necessary rights to view this resource, or it may be restricted to authorized users only. 
        If you believe this is a mistake, please contact the website administrator for assistance.
        </Typography>
        <Box
          component="img"
          src= {Forbidden}
          sx={{
            mx: 'auto',
            maxHeight: 366,
            my: { xs: 5, sm: 5 },
            maxWidth: '100%', 
          }}
        />
        <Button color="secondary" variant="outlined" onClick={handlegoback}>Go Back To Login</Button>
      </Box>
    </Container>
  );
}
