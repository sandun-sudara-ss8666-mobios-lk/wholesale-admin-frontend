import { Box, Typography, useTheme, } from "@mui/material"

function InboxMessages() {

    const theme = useTheme();

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
        sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
        }}
      >
        Inbox Messages
      </Typography>
      </Box>
    </Box>
  )
}

export default InboxMessages
