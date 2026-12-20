import { Box, Container, Grid, Typography } from "@mui/material"
import { AttachEmailOutlined } from '@mui/icons-material';
import Email from "../../../components/EmailConfiguration/EmailConfiguration"

function EmailConfiguration() {
  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 2 }}
      >
        <AttachEmailOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h4" color="textPrimary">
        Email Configuration
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Email />
        </Grid>

      </Grid>
      
    </Container>
  )
}

export default EmailConfiguration
