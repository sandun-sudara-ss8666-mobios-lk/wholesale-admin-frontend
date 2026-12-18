import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { apiPost } from "../../api/apiManager";
import EmailConfigTable from "../EmailConfigTable/EmailConfigTable";
import EmailConfigDrawer from "../EmailConfigTable/EmailConfigUpdate";
import { confirmDialog, showAlterToast } from "../../utils/swalHelper.js";

function EmailConfiguration() {
  const [configs, setConfigs] = useState([]);
  const [selectedConfig, setSelectedConfig] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchConfigs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiPost({ path: "/email-config/list", requestBody: {} });
      setConfigs(response?.data?.data || []);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Could not load email senders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  const openCreateDrawer = () => {
    setSelectedConfig(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (config) => {
    setSelectedConfig(config);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedConfig(null);
  };

  const handleSaved = async () => {
    closeDrawer();
    await fetchConfigs();
  };

  const handleDelete = (config) => {
    if (config.type === "DEFAULT") return;
    confirmDialog({
      title: "Delete this email sender?",
      text: `${config.type} messages will use the DEFAULT sender instead.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete sender",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        await apiPost({ path: "/email-config/delete", requestBody: { id: config.id } });
        showAlterToast({ icon: "success", title: "Email sender deleted." });
        await fetchConfigs();
      } catch (requestError) {
        showAlterToast({
          icon: "error",
          title: requestError?.response?.data?.message || "Could not delete this sender.",
        });
      }
    });
  };

  const hasDefault = configs.some((config) => config.type === "DEFAULT");

  return (
    <Stack spacing={2} sx={{ width: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Box>
          <Typography variant="h6" fontWeight={700}>Email Senders</Typography>
          <Typography variant="body2" color="text.secondary">
            Choose a sender by email purpose. If that type is not configured, BizBuddy uses DEFAULT.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateDrawer}>
          Add sender
        </Button>
      </Box>

      {!hasDefault && !loading && (
        <Alert severity="warning">Add a DEFAULT sender first. It is the fallback for every email type.</Alert>
      )}
      {error && <Alert severity="error" action={<Button color="inherit" onClick={fetchConfigs}>Retry</Button>}>{error}</Alert>}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
          <CircularProgress size={28} />
        </Box>
      ) : (
        <EmailConfigTable
          configs={configs}
          onEdit={openEditDrawer}
          onDelete={handleDelete}
        />
      )}

      <EmailConfigDrawer
        open={drawerOpen}
        config={selectedConfig}
        configs={configs}
        onClose={closeDrawer}
        onSaved={handleSaved}
      />
    </Stack>
  );
}

export default EmailConfiguration;
