import { Box, Typography, useTheme } from "@mui/material"
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';
import BundlePlans from "./BundlesAndSubscriptions/BundlePlans";
import CurrentBundles from "./BundlesAndSubscriptions/CurrentBundles";

function MyBundle() {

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
