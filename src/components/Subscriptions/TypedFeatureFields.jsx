import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Controller, useWatch } from "react-hook-form";
import {
  Alert,
  Box,
  Chip,
  FormControlLabel,
  Grid,
  InputAdornment,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { Search } from "@mui/icons-material";

import { legacyFeatureFields } from "./subscriptionFeatureUtils";
import SmsPlanFeature from "./SmsPlanFeature";

function TypedFeatureFields({ control, features, disabled = false }) {
  const [searchTerm, setSearchTerm] = useState("");
  const assignments =
    useWatch({ control, name: "FeatureAssignments", defaultValue: {} }) ?? {};
  const smsEnabled = useWatch({ control, name: "SmsEnabled" });
  const filteredFeatures = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const order = { product_limit: 0, banner_limit: 1, sms_credits: 2 };
    const sorted = [...features].sort((a, b) => (order[a.feature_key] ?? 3) - (order[b.feature_key] ?? 3));
    if (!query) return sorted;
    return sorted.filter((feature) =>
      `${feature.name} ${feature.feature_key}`.toLowerCase().includes(query),
    );
  }, [features, searchTerm]);
  const assignedCount = features.filter(
    (feature) =>
      feature.feature_key === 'sms_credits' ? smsEnabled : legacyFeatureFields[feature.feature_key] || Boolean(assignments[feature.id]),
  ).length;

  return (
    <Box sx={{ marginBottom: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 0.5 }}>
        <Typography variant="subtitle1" fontWeight="fontWeightMedium">
          Plan features
        </Typography>
        {features.length > 0 && (
          <Chip label={`${assignedCount} selected`} size="small" color="primary" variant="outlined" />
        )}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ marginBottom: 2 }}>
        Select the features included in this plan and provide the exact sentence shown to
        customers.
      </Typography>

      {features.length === 0 ? (
        <Alert severity="info">
          No feature definitions are available.
        </Alert>
      ) : (
        <>
          <TextField
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search features"
            size="small"
            fullWidth
            sx={{ marginBottom: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          {filteredFeatures.length === 0 ? (
            <Typography color="text.secondary" variant="body2" sx={{ py: 2, textAlign: "center" }}>
              No features match your search.
            </Typography>
          ) : (
          <Grid container spacing={1.5}>
          {filteredFeatures.map((feature) => {
            if (feature.feature_key === 'sms_credits') return (
              <Grid item xs={12} key={feature.id}><SmsPlanFeature control={control} disabled={disabled} /></Grid>
            );
            const usesLegacyValue = Boolean(legacyFeatureFields[feature.feature_key]);
            const isAssigned = usesLegacyValue || Boolean(assignments[feature.id]);

            return (
              <Grid item xs={12} key={feature.id}>
                <Box
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 1,
                    padding: 2,
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "minmax(160px, 0.8fr) minmax(170px, 0.8fr) minmax(220px, 1.2fr)",
                    },
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Box>
                    {usesLegacyValue ? (
                      <Typography variant="subtitle1">{feature.name}</Typography>
                    ) : (
                      <Controller
                        name={`FeatureAssignments.${feature.id}`}
                        control={control}
                        defaultValue={false}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={Boolean(field.value)}
                                onChange={(event) => field.onChange(event.target.checked)}
                              />
                            }
                            label={feature.name}
                          />
                        )}
                      />
                    )}
                    <Typography variant="caption" color="text.secondary" display="block">
                      {feature.feature_key} | {feature.value_type}
                    </Typography>
                  </Box>

                  {isAssigned && (
                    <>
                      {!usesLegacyValue ? (
                        <Controller
                          name={`FeatureValues.${feature.id}`}
                          control={control}
                          defaultValue={feature.value_type === "boolean" ? false : ""}
                          render={({ field, fieldState }) =>
                            feature.value_type === "boolean" ? (
                              <Box
                                sx={{
                                  minHeight: 56,
                                  border: 1,
                                  borderColor: "divider",
                                  borderRadius: 1,
                                  display: "flex",
                                  alignItems: "center",
                                  paddingX: 1.5,
                                  "&:hover": {
                                    borderColor: "text.primary",
                                  },
                                  "&:focus-within": {
                                    borderColor: "primary.main",
                                    borderWidth: 2,
                                    paddingX: "11px",
                                  },
                                }}
                              >
                                <FormControlLabel
                                  sx={{ margin: 0 }}
                                  control={
                                    <Switch
                                      {...field}
                                      checked={Boolean(field.value)}
                                      onChange={(event) => field.onChange(event.target.checked)}
                                    />
                                  }
                                  label={`${feature.name} value`}
                                />
                              </Box>
                            ) : (
                              <TextField
                                {...field}
                                type={
                                  ["integer", "decimal"].includes(feature.value_type)
                                    ? "number"
                                    : "text"
                                }
                                inputProps={
                                  feature.value_type === "integer"
                                    ? { step: 1 }
                                    : feature.value_type === "decimal"
                                      ? { step: "any" }
                                      : undefined
                                }
                                label={`${feature.name} value`}
                                error={Boolean(fieldState.error)}
                                helperText={fieldState.error?.message}
                                fullWidth
                              />
                            )
                          }
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Uses the matching plan value entered above.
                        </Typography>
                      )}
                      <Controller
                        name={`FeatureDisplayText.${feature.id}`}
                        control={control}
                        defaultValue=""
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Display text"
                            placeholder="Text shown to customers"
                            fullWidth
                          />
                        )}
                      />
                    </>
                  )}
                </Box>
              </Grid>
            );
          })}
          </Grid>
          )}
        </>
      )}
    </Box>
  );
}

TypedFeatureFields.propTypes = {
  control: PropTypes.object.isRequired,
  features: PropTypes.array.isRequired,
  disabled: PropTypes.bool,
};

export default TypedFeatureFields;
