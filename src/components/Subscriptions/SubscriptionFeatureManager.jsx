import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";

import { apiPost } from "../../api/apiManager";
import { showAlterToast } from "../../utils/swalHelper";

const emptyFeature = {
  feature_key: "",
  name: "",
  value_type: "boolean",
};

function SubscriptionFeatureManager() {
  const [feature, setFeature] = useState(emptyFeature);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadFeatures = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiPost({
        path: "/subscription-plan/feature/list",
        requestBody: {},
      });
      if (response.data?.status !== 200) {
        throw new Error(response.data?.message || "Failed to load subscription features.");
      }
      setFeatures(response.data?.data ?? []);
    } catch (loadError) {
      setError(loadError.message || "Failed to load subscription features.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeatures();
  }, [loadFeatures]);

  const update = (name) => (event) =>
    setFeature((current) => ({ ...current, [name]: event.target.value }));

  const resetForm = () => setFeature(emptyFeature);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await apiPost({
        path: feature.id
          ? "/subscription-plan/feature/update"
          : "/subscription-plan/feature/create",
        requestBody: {
          ...(feature.id ? { id: feature.id } : {}),
          feature_key: feature.feature_key.trim(),
          name: feature.name.trim(),
          value_type: feature.value_type,
        },
      });
      if (![200, 201].includes(response.data?.status)) {
        throw new Error(response.data?.message || "Failed to save subscription feature.");
      }
      showAlterToast({
        icon: "success",
        title: `Feature ${feature.id ? "updated" : "created"} successfully.`,
      });
      resetForm();
      await loadFeatures();
    } catch (saveError) {
      showAlterToast({
        icon: "error",
        title:
          saveError.response?.data?.message ||
          saveError.message ||
          `Failed to ${feature.id ? "update" : "create"} feature.`,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box
        component="form"
        onSubmit={submit}
        sx={{ backgroundColor: "white", boxShadow: 1, borderRadius: 2, padding: 2 }}
      >
        <Typography variant="h6" sx={{ marginBottom: 0.5 }}>
          {feature.id ? "Edit" : "Create"} subscription feature
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ marginBottom: 2 }}>
          Define reusable feature metadata here. Values and customer-facing text are set
          separately for each subscription plan.
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              label="Feature key"
              value={feature.feature_key}
              onChange={update("feature_key")}
              helperText="Use lowercase snake_case, for example product_limit"
              inputProps={{ pattern: "[a-z][a-z0-9_]*" }}
              required
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              label="Name"
              value={feature.name}
              onChange={update("name")}
              required
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              label="Value type"
              value={feature.value_type}
              onChange={update("value_type")}
              fullWidth
            >
              {["boolean", "integer", "decimal", "string", "enum"].map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid
            item
            xs={12}
            sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}
          >
            {feature.id && (
              <Button type="button" onClick={resetForm} disabled={saving}>
                Cancel
              </Button>
            )}
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : feature.id ? "Save feature" : "Create feature"}
            </Button>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ backgroundColor: "white", boxShadow: 1, borderRadius: 2, padding: 2 }}>
        <Typography variant="h6" sx={{ marginBottom: 2 }}>
          Available subscription features
        </Typography>
        {loading && (
          <Box sx={{ display: "flex", justifyContent: "center", paddingY: 4 }}>
            <CircularProgress />
          </Box>
        )}
        {!loading && error && <Alert severity="error">{error}</Alert>}
        {!loading && !error && features.length === 0 && (
          <Alert severity="info">No subscription features have been created yet.</Alert>
        )}
        {!loading && !error && features.length > 0 && (
          <Box sx={{ overflowX: "auto" }}>
            <table style={{ width: "100%", minWidth: "560px", borderCollapse: "collapse" }}>
              <thead style={{ backgroundColor: "#f4f4f4" }}>
                <tr>
                  <th style={{ padding: "12px 16px", textAlign: "left" }}>Key</th>
                  <th style={{ padding: "12px 16px", textAlign: "left" }}>Name</th>
                  <th style={{ padding: "12px 16px", textAlign: "left" }}>Type</th>
                  <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {features.map((item) => (
                  <tr key={item.id}>
                    <td style={{ padding: "12px 16px" }}>{item.feature_key}</td>
                    <td style={{ padding: "12px 16px" }}>{item.name}</td>
                    <td style={{ padding: "12px 16px" }}>{item.value_type}</td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <Button type="button" onClick={() => setFeature(item)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default SubscriptionFeatureManager;
