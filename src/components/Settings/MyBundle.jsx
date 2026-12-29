import { Alert, Box, Typography, useTheme } from "@mui/material"
import { useLocation } from 'react-router-dom';
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';
import BundlePlans from "./BundlesAndSubscriptions/BundlePlans";
import CurrentBundles from "./BundlesAndSubscriptions/CurrentBundles";

function MyBundle() {
    const location = useLocation();

    const theme = useTheme();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Typography
            sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: theme.typography.h6.fontWeight,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 1,
            marginY: 1,
          }}
        >
          <SubscriptionsIcon/> My Bundles
        </Typography>
        {location.state?.purchaseSubmitted && <Alert severity="success">Payment submitted for verification. Your bundle appears after approval. Reference: {location.state.paymentReference}</Alert>}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box>
            <CurrentBundles/>
          </Box>
          <BundlePlans/>
        </Box>
      </Box>
    </Box>
  )
}

export default MyBundle
