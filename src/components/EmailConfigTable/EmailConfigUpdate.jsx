import { useEffect, useState } from "react";
import {
  Alert,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
} from "@mui/material";
import ReusableDrawer from "../Drawer/ReusableDrawer";
import { apiPost } from "../../api/apiManager";

const EMAIL_TYPES = ["DEFAULT", "NOTIFICATION", "REGISTRATION", "OTP"];
const FORM_ID = "email-sender-form";

export default function EmailConfigUpdate({ open, config, configs, onClose, onSaved }) {
  const [type, setType] = useState("DEFAULT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("");
  const [fromName, setFromName] = useState("BizBuddy");
  const [secure, setSecure] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setType(config?.type || "DEFAULT");
    setEmail(config?.email || "");
    setPassword("");
    setHost(config?.smtp_host || "");
    setPort(config?.smtp_port ? String(config.smtp_port) : "");
    setFromName(config?.from_name || "BizBuddy");
    setSecure(Boolean(config?.secure) || Number(config?.smtp_port) === 465);
    setError("");
  }, [open, config]);

  const saveConfig = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !host.trim() || !Number(port)) {
      setError("Email, SMTP host, and a valid port are required.");
      return;
    }
    if (!config && !password) {
      setError("Enter an SMTP password for the new sender.");
      return;
    }

    setSaving(true);
    const requestBody = {
      ...(config ? { id: config.id } : {}),
      type,
      email: email.trim(),
      smtp_host: host.trim(),
      smtp_port: Number(port),
      from_name: fromName.trim() || "BizBuddy",
      secure: Number(port) === 465 || secure,
      ...(password ? { password } : {}),
    };
    try {
      const response = await apiPost({
        path: config ? "/email-config/update" : "/email-config/create",
        requestBody,
      });
      await onSaved?.(response?.data?.data);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Could not save this email sender.");
    } finally {
      setSaving(false);
    }
  };

  const usedTypes = new Set(configs.map((item) => item.type));
  const typeLocked = config?.type === "DEFAULT";

  return (
    <ReusableDrawer
      open={open}
      onClose={onClose}
      mode={config ? "edit" : "add"}
      showModeBadge
      size="md"
      title={config ? `Edit ${config.type} sender` : "Add email sender"}
      subtitle="Choose a sender for one email purpose. Missing types use DEFAULT."
      formId={FORM_ID}
      busy={saving}
      error={error || null}
      primaryAction={{ label: saving ? "Saving…" : "Save sender", type: "submit" }}
      secondaryAction={{ label: "Cancel" }}
    >
      <Stack component="form" id={FORM_ID} onSubmit={saveConfig} spacing={2} noValidate>
        <FormControl fullWidth size="small" disabled={typeLocked}>
          <InputLabel id="email-config-type-label">Email purpose</InputLabel>
          <Select
            labelId="email-config-type-label"
            label="Email purpose"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            {EMAIL_TYPES.map((item) => (
              <MenuItem
                key={item}
                value={item}
                disabled={usedTypes.has(item) && item !== config?.type}
              >
                {item}{item === "DEFAULT" ? " (fallback sender)" : ""}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {typeLocked
              ? "DEFAULT stays available as the fallback sender."
              : "Each email purpose can have one sender configuration."}
          </FormHelperText>
        </FormControl>

        <TextField
          label="From email / SMTP username"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          fullWidth
          size="small"
          autoComplete="off"
        />
        <TextField
          label="SMTP password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={config ? "Leave blank to keep the saved password" : "Enter SMTP password"}
          required={!config}
          fullWidth
          size="small"
          autoComplete="new-password"
        />
        <TextField
          label="SMTP host"
          value={host}
          onChange={(event) => setHost(event.target.value)}
          required
          fullWidth
          size="small"
          autoComplete="off"
        />
        <TextField
          label="SMTP port"
          type="number"
          value={port}
          onChange={(event) => setPort(event.target.value)}
          required
          fullWidth
          size="small"
          inputProps={{ min: 1, max: 65535 }}
        />
        <TextField
          label="From name"
          value={fromName}
          onChange={(event) => setFromName(event.target.value)}
          fullWidth
          size="small"
        />
        <FormControlLabel
          control={
            <Switch
              checked={Number(port) === 465 || secure}
              disabled={Number(port) === 465}
              onChange={(event) => setSecure(event.target.checked)}
            />
          }
          label="Use SSL/TLS"
        />
        <Alert severity="info">
          Port 465 enables SSL automatically. Sender changes apply to the next email without restarting the API.
        </Alert>
      </Stack>
    </ReusableDrawer>
  );
}
