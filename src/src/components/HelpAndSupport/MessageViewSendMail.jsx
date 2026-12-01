
import { useForm } from 'react-hook-form';
import { Button, Typography, Grid, Card, CardContent } from '@mui/material';
import MTextField from "../../components/MarketTextField/MTextField"; 




function MessageViewUserDetails() {

    const { control } = useForm();

  return (
        <Grid item xs={12} md={6} sx={{ padding: 0, paddingX: { xs: 2, sm:0 } }}>
          <Card sx={{  pt: 2, pb: 2  }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Send Mail
              </Typography>
              <Grid container>
                        <Grid container sx={{ mb: 2 ,mt:2}}>
                        <MTextField
                        name="subject"
                        variant="outlined"
                        fullWidth
                        control={control}
                        placeholder="Subject"
                        size="small"
                        sx={{ mb: 2 ,mt:2}}
                      />
                        </Grid>
              
                          <Grid container sx={{ mb: 2 ,mt:2}}>
                        <MTextField
                          name="mailbody"
                          variant="outlined"
                          fullWidth
                          control={control}
                          multiline
                          rows={4}
                          placeholder="Please send a Feedback"
                          sx={{ mb: 2 ,mt:2}}
                        />
                        </Grid>
              </Grid>
              <Button variant="contained" color="primary" fullWidth endIcon={<i className="fas fa-paper-plane"></i>}>
                Send
              </Button>
            </CardContent>
          </Card>
        </Grid>
  );
}

export default MessageViewUserDetails;
