import { Container, Box, Avatar, Typography, Grid } from '@mui/material';
import CheckListIcon from '../../../assets/icons/checklist.png';
import WithdrawMethodListTable from '../../../components/Vendor/WithdrawMethodListTable';
import WithdrawMethods from '../../../../mock-data/Vendor/WithdrawMethodList.json';

function WithdrawMethodList() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 2 }}>
        <Avatar sx={{ width: 50, height: 50, backgroundColor: 'transparent' }}>
          <img src={CheckListIcon} alt="Vendor List" />
        </Avatar>
        <Typography variant="h5" color="textPrimary">
          Withdraw Method List
        </Typography>
      </Box>
      <Grid item xs={12}>
        <WithdrawMethodListTable WithdrawMethods={WithdrawMethods}/>
      </Grid>
    </Container>
  )
}

export default WithdrawMethodList
