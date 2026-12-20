import { Box, Typography, Grid, Card, CardContent, Chip } from '@mui/material';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import PropTypes from 'prop-types';



function MessageViewUserDetails({message}) {

  {<CheckCircleOutlineOutlinedIcon/>}

      // Helper function to get status chips
      const getStatusChip = (status) => {
        let color;
        let icon;
        switch(status) {
          case 'Replied':
            color = 'success';
            icon = <CheckCircleOutlineOutlinedIcon/> ;
            break;
          case 'Pending':
            color = 'warning';
            icon = <AutorenewOutlinedIcon/> ;
            break;
          case 'Rejected':
            color = 'error';
            icon =<CancelOutlinedIcon/>;
            break;
          default:
            color = 'default';
            break;
        }
        return (
          <Chip icon={icon} label={status} color={color} size="small" sx={{ textTransform: 'capitalize' }} />
        );
      };

  return (
    <Grid item xs={12} md={6} sx={{ padding: 0, paddingX: { xs: 2, sm:0 } }} >
    <Card sx={{ minHeight: { xs: 'auto', md: '345px' } }}>
      <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
      <Typography variant="h5" gutterBottom >
          User Details
        </Typography>
          {getStatusChip(message.ReplyStatus)}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',mt:4, mb: 4 }}>
          <Typography variant="overline">Customer Information :</Typography>
        </Box>

        <Grid container item xs={12} flex={'display'} flexDirection={'column'}>

          <Grid container item xs={12} flex={'display'} flexDirection={'row'}>
            <Grid container item xs={4}  flex={'display'} flexDirection={'column'}>
            <Typography variant="body2" sx={{ mb: 2 }}>
            <strong>Name:</strong>
            </Typography>
            </Grid>
            <Grid item xs={8}  flex={'display'} flexDirection={'column'}>
            <Typography variant="body2" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
            {message.Name}
            </Typography>
            </Grid>
          </Grid>

          <Grid container item xs={12} flex={'display'} flexDirection={'row'}>
            <Grid item xs={4}  flex={'display'} flexDirection={'column'}>
            <Typography variant="body2" sx={{ mb: 2 }}>
            <strong>Mobile no:</strong>
            </Typography>
            </Grid>
            <Grid item xs={8}  flex={'display'} flexDirection={'column'}>
            <Typography variant="body2" sx={{ mb: 2 }}>
            0*********
            </Typography>
            </Grid>
          </Grid>

          <Grid container item xs={12} flex={'display'} flexDirection={'row'}>
            <Grid item xs={4}  flex={'display'} flexDirection={'column'}>
            <Typography variant="body2" sx={{ mb: 2 }}>
            <strong>Email:</strong>
            </Typography>
            </Grid>
            <Grid item xs={8}  flex={'display'} flexDirection={'column'}>
            <Typography variant="body2" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
            {message.ContactInfo}
            </Typography>
            </Grid>
          </Grid>


        </Grid>
      </CardContent>
    </Card>
  </Grid>
  );
}


MessageViewUserDetails.propTypes = {
  message: PropTypes.arrayOf(
    PropTypes.shape({
      Name: PropTypes.string.isRequired,
      ContactInfo: PropTypes.string.isRequired,
      ReplyStatus: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default MessageViewUserDetails;
