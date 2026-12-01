import { Container, Box, Avatar, Typography, Grid } from '@mui/material';
import WithdrawIcon from '../../../assets/icons/withdraw.png';
import WithdrawRequestTable from '../../../components/Vendor/WithdrawRequestTable';
import WithdrawRequestList from '../../../../mock-data/Vendor/WithdrawRequestList.json';


function Withdraw() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 2 }}>
        <Avatar sx={{ width: 50, height: 50, backgroundColor: 'transparent' }}>
          <img src={WithdrawIcon} alt="Vendor List" />
        </Avatar>
        <Typography variant="h5" color="textPrimary">
          Withdraw
        </Typography>
      </Box>
      <Grid item xs={12}>
        <WithdrawRequestTable WithdrawRequestList={WithdrawRequestList}/>
      </Grid>
    </Container>
  )
}

export default Withdraw
