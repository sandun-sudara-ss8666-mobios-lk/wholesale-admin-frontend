import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { Close, SaveOutlined } from "@mui/icons-material";

import { apiPost } from "../../api/apiManager";
import addSubscriptionSchema from "../../schema/Subscription/addSubscriptionSchema";
import { showAlterToast } from "../../utils/swalHelper.js";
import FormattedNumberInputTextField from "../MarketTextField/FormattedNumberInputTextField.jsx";
import MTextField from "../MarketTextField/MTextField";
import TypedFeatureFields from "./TypedFeatureFields";
import {
  buildFeaturePayload,
  emptySubscriptionValues,
} from "./subscriptionFeatureUtils";

const numericFields = [
  ["GracePeriod", "Grace period (days)"],
  ["RemainderDayCount", "Reminder day count"],
];

function SubscriptionDrawer({ open, mode, defaultValues, onClose, onSaved }) {
  const [features, setFeatures] = useState([]);
  const [featuresLoading, setFeaturesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const isEdit = mode === "edit";
  const formValues = useMemo(
    () => ({ ...emptySubscriptionValues, ...defaultValues }),
    [defaultValues],
  );

  const { control, handleSubmit, reset, clearErrors } = useForm({
    defaultValues: formValues,
    resolver: yupResolver(addSubscriptionSchema),
    mode: "onTouched",
  });
  const smsEnabled = useWatch({ control, name: "SmsEnabled" });

  useEffect(() => {
    if (!smsEnabled) clearErrors(["SmsIncludedCredits", "SmsDisplayText", "SmsBundleTopups"]);
  }, [smsEnabled, clearErrors]);

  useEffect(() => {
    if (!open) return;
    reset(formValues);
  }, [formValues, open, reset]);

  useEffect(() => {
    if (!open) return;

    let active = true;
    setFeatures([]);
    setFeaturesLoading(true);
    apiPost({ path: "/subscription-plan/feature/list", requestBody: {} })
      .then((response) => {
        if (active) setFeatures((response.data?.data ?? []).filter(feature =>
          ['product_limit', 'banner_limit', 'sms_credits', 'quotation_enabled', 'store_enabled', 'verified_badge_enabled'].includes(feature.feature_key)));
      })
      .catch(() =>
        showAlterToast({
          icon: "error",
          title: "Failed to load subscription features.",
        }),
      )
      .finally(() => {
        if (active) setFeaturesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  const closeDrawer = () => {
    if (!saving) onClose();
  };

  const onSubmit = async (data) => {
    for (const feature of features.filter(item => item.feature_key !== 'sms_credits' && item.value_type === 'integer' && data.FeatureAssignments?.[item.id])) {
      const raw = data.FeatureValues?.[feature.id];
      if (raw == null || raw === '' || !Number.isSafeInteger(Number(raw)) || Number(raw) < 0) {
        showAlterToast({ icon: 'error', title: `Enter a non-negative whole number for ${feature.name}.` });
        return;
      }
    }
    const payload = {
      ...(isEdit ? { id: defaultValues.id, is_active: data.IsActive } : {}),
      subscription_name: data.SubscriptionName,
      grace_period_days: Number.parseInt(data.GracePeriod, 10),
      payment_reminder_days: Number.parseInt(data.RemainderDayCount, 10),
      is_quotation_enabled: data.RequestQuotationAvailability,
      is_store_enabled: data.StoreAvailable,
      is_verified_badge_enabled: data.VerifiedBadge,
      sms_notifications_enabled: data.SmsEnabled,
      sms_included_credits: data.SmsEnabled ? Number(data.SmsIncludedCredits) : 0,
      sms_bundle_topups_enabled: Boolean(data.SmsEnabled && data.SmsBundleTopups),
      price: Number(String(data.SubscriptionPrice).replace(/,/g, "")),
      setup_price: Number(String(data.SetupPrice).replace(/,/g, "")),
      subscription_days: Number.parseInt(data.SubscriptionDuration, 10),
      features: buildFeaturePayload(features, data),
    };

    setSaving(true);
    try {
      const response = await apiPost({
        path: isEdit ? "/subscription-plan/update" : "/subscription-plan/create",
        requestBody: payload,
      });

      if (response.status !== 201) {
        throw new Error(response.data?.message || "Unable to save subscription.");
      }

      showAlterToast({
        icon: "success",
        title: `Subscription ${isEdit ? "updated" : "created"} successfully!`,
      });
      onSaved();
      onClose();
    } catch (error) {
      showAlterToast({
        icon: "error",
        title:
          error.response?.data?.message ||
          error.message ||
          `Failed to ${isEdit ? "update" : "create"} subscription.`,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={closeDrawer}
      sx={{ zIndex: (theme) => theme.zIndex.drawer + 2 }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: '50%', md: '60%' },
          maxWidth: "100vw",
          display: "flex",
          flexDirection: "column",
          bgcolor: "background.paper",
          color: "text.primary",
          borderLeft: 1,
          borderLeftColor: "divider",
          borderRight: 0,
        },
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6">
            {isEdit ? "Edit subscription" : "Create subscription"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isEdit
              ? "Update plan limits, pricing and included features."
              : "Set up pricing, usage limits and the features included in this plan."}
          </Typography>
        </Box>
        <IconButton aria-label="Close subscription drawer" onClick={closeDrawer} disabled={saving}>
          <Close />
        </IconButton>
      </Box>
      <Divider />

      <Box
        component="form"
        noValidate
        id="subscription-form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
      >
        <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 2, sm: 3 }, py: 3 }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="subtitle1" fontWeight="fontWeightMedium" mb={1.5}>
                Plan details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <MTextField
                    control={control}
                    name="SubscriptionName"
                    label="Subscription name"
                    placeholder="e.g. Business"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <MTextField
                    control={control}
                    name="SubscriptionDuration"
                    label="Duration (days)"
                    placeholder="e.g. 30"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormattedNumberInputTextField
                    control={control}
                    name="SubscriptionPrice"
                    label="Monthly price"
                    placeholder="Enter monthly price"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormattedNumberInputTextField
                    control={control}
                    name="SetupPrice"
                    label="Setup price"
                    placeholder="Enter setup price"
                    required
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider />


            <Box>
              <Typography variant="subtitle1" fontWeight="fontWeightMedium" mb={0.5}>
                Billing timing
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={1.5}>
                Grace days extend access after the term ends. Reminder days set how far in advance to notify the vendor.
              </Typography>
              <Grid container spacing={2}>
                {numericFields.map(([name, label]) => (
                  <Grid item xs={12} sm={6} key={name}>
                    <MTextField
                      control={control}
                      name={name}
                      label={label}
                      placeholder={`Enter ${label.toLowerCase()}`}
                      required
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Divider />

            <Box>
              <Typography variant="subtitle1" fontWeight="fontWeightMedium" mb={1.5}>
                Availability
              </Typography>
              <Grid container spacing={1.5}>
                {[
                  ["RequestQuotationAvailability", "Request quotations"],
                  ["StoreAvailable", "Online store"],
                ].map(([name, label]) => (
                  <Grid item xs={12} sm={6} key={name}>
                    <Paper variant="outlined" sx={{ px: 1.5, py: 0.5 }}>
                      <Controller
                        name={name}
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            sx={{ width: "100%", m: 0, justifyContent: "space-between" }}
                            label={label}
                            labelPlacement="start"
                            control={
                              <Switch
                                {...field}
                                checked={Boolean(field.value)}
                                onChange={(event) => field.onChange(event.target.checked)}
                              />
                            }
                          />
                        )}
                      />
                    </Paper>
                  </Grid>
                ))}
                {isEdit && (
                  <Grid item xs={12}>
                    <Paper variant="outlined" sx={{ px: 1.5, py: 0.75 }}>
                      <Controller
                        name="IsActive"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            sx={{ width: "100%", m: 0, justifyContent: "space-between" }}
                            label={
                              <Box>
                                <Typography variant="body1">Active plan</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {defaultValues.IsDefault
                                    ? "The default plan must remain active."
                                    : "Inactive plans cannot be selected for new subscriptions."}
                                </Typography>
                              </Box>
                            }
                            labelPlacement="start"
                            control={
                              <Switch
                                {...field}
                                checked={Boolean(field.value)}
                                disabled={defaultValues.IsDefault}
                                onChange={(event) => field.onChange(event.target.checked)}
                              />
                            }
                          />
                        )}
                      />
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </Box>

            <Divider />

            {featuresLoading ? (
              <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
                <CircularProgress size={28} />
              </Box>
            ) : (
              <TypedFeatureFields control={control} features={features} disabled={saving} />
            )}
          </Stack>
        </Box>

        <Divider />
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            display: "flex",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 1.5,
            bgcolor: "background.paper",
          }}
        >
          <Button variant="outlined" onClick={closeDrawer} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={saving || featuresLoading || !features.length}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}
          >
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create subscription"}
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}

SubscriptionDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  mode: PropTypes.oneOf(["create", "edit"]).isRequired,
  defaultValues: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};

SubscriptionDrawer.defaultProps = {
  defaultValues: emptySubscriptionValues,
};

export default SubscriptionDrawer;
