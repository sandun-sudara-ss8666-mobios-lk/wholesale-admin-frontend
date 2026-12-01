import { useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, Chip } from '@mui/material';




function MessageViewUserDetails() {


  const [messageLog] = useState([
    {
      sender: 'Customer',
      subject: 'Some Information',
      message:
        "It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English.",
      type: 'customer',
    },
    {
      sender: 'Admin',
      subject: 'Regarding Error you mentioned',
      message: "It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English.",
      type: 'admin',
    },
  ]);

  return (
    <Grid item xs={12} sx={{ padding: 0, paddingX: { xs: 2, sm:0 } }}>
    <Card sx={{  pt: 2, pb: 2  }}>
      <CardContent>
        <Typography variant="h6" mb={2}>
          Message Log
        </Typography>
        {messageLog.map((log, index) => (
          <Box
            key={index}
            sx={{
              border: '1px solid #ddd',
              borderRadius: 1,
              p: 2,
              backgroundColor: log.type === 'admin' ? '#FBE6E6' : '#EBE4F2',
              mb: 2,
            }}
          >

            <Chip
              label={log.sender}
              color={log.sender === 'Admin' ? 'error' : 'primary'}
              size="small"
              fontWeight='bold'
            />
            {log.subject && (
              <Typography variant="body2" color="textSecondary"sx={{ mt: 1 }}>
                Subject: {log.subject}
              </Typography>
            )}
            <Typography variant="body2" sx={{ mt: 1 }}>
              {log.message}
            </Typography>
          </Box>
        ))}
      </CardContent>
    </Card>
  </Grid>
  );
}

export default MessageViewUserDetails;
