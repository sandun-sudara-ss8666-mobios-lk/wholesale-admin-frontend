import { Box, Container, Typography } from "@mui/material";
import { ViewCompactAlt } from "@mui/icons-material";

import SubscriptionFeatureManager from "../../../components/Subscriptions/SubscriptionFeatureManager";

function SubscriptionFeatures() {
  return (
    <Container
      sx={{ minWidth: "100%", minHeight: "100%", paddingY: 2, paddingX: { xs: 2 } }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 2 }}>
        <ViewCompactAlt sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Subscription Features
        </Typography>
      </Box>
      <SubscriptionFeatureManager />
    </Container>
  );
}

export default SubscriptionFeatures;
