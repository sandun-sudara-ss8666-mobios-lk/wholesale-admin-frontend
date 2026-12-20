import { useParams } from 'react-router-dom';
import { Box,Typography, Grid, } from '@mui/material';
import MessageOutlinedIcon from '@mui/icons-material/MessageOutlined';
import MessageViewUserDetails from '../../../components/HelpAndSupport/MessageViewUserDetails'
import MessageViewSendMail from '../../../components/HelpAndSupport/MessageViewSendMail'
import MessageViewLog from '../../../components/HelpAndSupport/MessageViewLog'
// Importing mock data from JSON file
import messages from '../../../../mock-data/HelpAndSupport/message';
  

const MessageView = () => {

    // Get the messageId from the URL using useParams()
    const { messageId } = useParams();

    // Convert the messageId to an integer (if it's a number in your data)
    const messageIdNumber = parseInt(messageId, 10);
  
    // Find the message with the corresponding id
    const message = messages.find(msg => msg.id === messageIdNumber);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <MessageOutlinedIcon sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
        Message View
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* User Details Section */}
        <MessageViewUserDetails message={message}/>

        {/* Send Mail Section */}
        <MessageViewSendMail message={message}/>

        {/* Message Log Section */}
        <MessageViewLog message={message}/>
      </Grid>
    </Box>
  );
};

export default MessageView;
