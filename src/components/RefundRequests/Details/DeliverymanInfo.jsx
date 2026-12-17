import { Box, Grid, Typography, useTheme } from '@mui/material';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PropTypes from 'prop-types';

function DeliverymanInfo({data}) {
  const theme = useTheme();


  if(data.name==""){
    return (
      <Box
        sx={{
          backgroundColor: theme.palette.background.paper,
          boxShadow: 1,
          borderRadius: 2,
          padding: 2,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <Typography
          variant="h6"
          color="text.primary"
          sx={{ marginBottom: 1 }}
        >
          Deliveryman Info
        </Typography>
  
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 1,
            padding: 2,
            backgroundColor: '#f4f6f8', // Slightly lighter gray for the box
            borderRadius: 2,
          }}
        >
          <GroupsOutlinedIcon
            sx={{ fontSize: 40, marginRight: 1 }}
          />
          <Typography
            variant="body1"
            color="text.secondary"
            fontSize={theme.typography.caption}
          >
          No Delivery Man Available
          </Typography>
        </Box>
      </Box>
    )
  }
  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <Typography
        variant="h6"
        color="text.primary"
        sx={{ marginBottom: 1 }}
      >
        Deliveryman Info
      </Typography>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 1,
          padding: 2,
          backgroundColor: '#f4f6f8', // Slightly lighter gray for the box
          borderRadius: 2,
        }}
      >
        
        <GroupsOutlinedIcon
          sx={{ fontSize: 40, color:"text.secondary", mr: 2, flexShrink: 0 }}
        />
        <Grid container item xs={12} sx={{ display:"flex",flexDirection:"column", minWidth: 0 }}>
          <Grid container item xs={12}>
          <Typography
          variant="body1"
          color="text.secondary"
          fontSize={theme.typography.caption}
          mb={1}
          sx={{ overflowWrap: 'anywhere' }}
        >
        <strong>Delivery assigned to</strong> {data.name}
        </Typography>
          </Grid>
          <Grid container item xs={12}>
          <Typography
          variant="body1"
          color="text.secondary"
          fontSize={theme.typography.caption}
          sx={{ overflowWrap: 'anywhere' }}
        >
        <strong>Contact Info</strong> {data.phone}
        </Typography>

          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

DeliverymanInfo.propTypes = {
  data: PropTypes.shape({
    name: PropTypes.string.isRequired,
    phone: PropTypes.number.isRequired,
  }).isRequired,
};

export default DeliverymanInfo;


