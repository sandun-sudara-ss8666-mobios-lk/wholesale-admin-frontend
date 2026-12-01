import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import notFound from '../../assets/images/notfound.png'
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useUserRole } from '../../hooks/useUserData'

export default function NotFoundView() {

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
          overflow: 'hidden', // Prevent scrolling
        }}
      >
        <Typography variant="h3" sx={{ mb: 3, color: 'black' }}>
          Sorry, page not found!
        </Typography>

        <Typography sx={{ color: 'text.secondary' }}>
          Sorry, we couldn’t find the page you’re looking for. Perhaps you’ve mistyped the URL? Be
          sure to check your spelling.
        </Typography>
        <Box
          component="img"
          src= {notFound}
          sx={{
            mx: 'auto',
            maxHeight: 366,
            my: { xs: 5, sm: 5 },
            maxWidth: '100%', // Ensure the image fits properly within the container
          }}
        />
        <Button color="secondary" variant="outlined" onClick={handlegoback}>Go Back To Login</Button>
      </Box>
    </Container>
  );
}
