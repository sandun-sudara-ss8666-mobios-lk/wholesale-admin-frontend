import { useMemo, useState } from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import { Add, ViewCompactAlt } from "@mui/icons-material";
import SubscriptionDrawer from "../../../components/Subscriptions/SubscriptionDrawer";
import SubscriptionsTable from "../../../components/Subscriptions/SubscriptionsTable";
import {
  emptySubscriptionValues,
  isEnabledValue,
} from "../../../components/Subscriptions/subscriptionFeatureUtils";
import SmsCreditBalances from "../../../components/Subscriptions/SmsCreditBalances";

function Subscription() {
  const [drawerState, setDrawerState] = useState({ open: false, subscription: null });
  const [refreshKey, setRefreshKey] = useState(0);
  const isEdit = Boolean(drawerState.subscription);

  const drawerValues = useMemo(() => {
    const subscription = drawerState.subscription;
    if (!subscription) return emptySubscriptionValues;

    return {
      ...emptySubscriptionValues,
      id: subscription.id,
      SubscriptionName: subscription.subscription_name,
      SubscriptionDuration: String(subscription.subscription_days),
      SubscriptionPrice: String(subscription.price ?? subscription.monthly_price ?? ""),
      SetupPrice: String(subscription.setup_price ?? 0),
      GracePeriod: String(subscription.grace_period_days),
      RemainderDayCount: String(subscription.payment_reminder_days),
      StoreAvailable: isEnabledValue(subscription.is_store_enabled),
      VerifiedBadge: isEnabledValue(subscription.is_verified_badge_enabled),
      RequestQuotationAvailability: isEnabledValue(subscription.is_quotation_enabled),
      IsActive: isEnabledValue(subscription.is_active),
      IsDefault: subscription.is_default === "Y",
      SmsEnabled: isEnabledValue(subscription.sms_notifications_enabled),
      SmsIncludedCredits: String(subscription.sms_included_credits ?? 0),
      SmsDisplayText: subscription.features?.find(feature => feature.key === 'sms_credits')?.display_text ?? "",
      SmsBundleTopups: isEnabledValue(subscription.sms_bundle_topups_enabled),
      FeatureAssignments: Object.fromEntries(
        (subscription.features || []).map((feature) => [feature.id, true]),
      ),
      FeatureValues: Object.fromEntries(
        (subscription.features || []).map((feature) => [feature.id, feature.value]),
      ),
      FeatureDisplayText: Object.fromEntries(
        (subscription.features || []).map((feature) => [
          feature.id,
          feature.display_text ?? "",
        ]),
      ),
    };
  }, [drawerState.subscription]);

  const closeDrawer = () => setDrawerState({ open: false, subscription: null });

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          marginBottom: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <ViewCompactAlt sx={{ fontSize: 30 }} />
          <Box>
            <Typography variant="h5" color="textPrimary">
              Subscriptions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage plans, pricing and feature access.
            </Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setDrawerState({ open: true, subscription: null })}
        >
          Create subscription
        </Button>
      </Box>

      <SubscriptionsTable
        refreshKey={refreshKey}
        onEdit={(subscription) => setDrawerState({ open: true, subscription })}
      />
      <SmsCreditBalances />

      <SubscriptionDrawer
        open={drawerState.open}
        mode={isEdit ? "edit" : "create"}
        defaultValues={drawerValues}
        onClose={closeDrawer}
        onSaved={() => setRefreshKey((current) => current + 1)}
      />
    </Container>
  );
}

export default Subscription;
