import { Container, Box, Typography, Grid } from '@mui/material';
import MessageOutlinedIcon from '@mui/icons-material/MessageOutlined';
import MessagesTable from "../../../components/HelpAndSupport/MessagesTable"

// Importing mock data from JSON file
import messages from '../../../../mock-data/HelpAndSupport/message';

function Messages() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <MessageOutlinedIcon sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
        Customer Message
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
          <MessagesTable messages={messages} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default Messages