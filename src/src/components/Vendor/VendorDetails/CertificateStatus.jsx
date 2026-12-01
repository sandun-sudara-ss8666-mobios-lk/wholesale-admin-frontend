import { useEffect, useState } from "react";
import { Box, Chip, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { apiPost } from "../../../api/apiManager";

const labels = { pending: "Queued", ongoing: "Processing", finished: "Ready", failed: "Failed" };
const colors = { pending: "warning", ongoing: "info", finished: "success", failed: "error" };

export default function CertificateStatus({ vendorId }) {
  const [certificate, setCertificate] = useState(null);
  useEffect(() => {
    let active = true;
    let timer;
    const refresh = async () => {
      let result;
      try {
        const response = await apiPost({ path: "/vendor/certificate/status", requestBody: { vendor_id: vendorId } });
        if (![200, 201].includes(response.data?.status)) throw new Error("Status unavailable");
        result = response.data.data;
      } catch {
        result = { available: false };
      }
      if (!active) return;
      setCertificate(result);
      if (!["finished", "failed"].includes(result.status)) {
        timer = setTimeout(refresh, 15000);
      }
    };
    setCertificate(null);
    refresh();
    return () => { active = false; clearTimeout(timer); };
  }, [vendorId]);

  const label = !certificate ? "Checking…"
    : !certificate.available ? "Status unavailable"
    : labels[certificate.status] || "Status unavailable";
  return (
    <Box sx={{ my: 2, display: "flex", alignItems: "center", gap: 1, minWidth: 0 }} role="status" aria-live="polite">
      <Typography variant="body2" fontWeight={600} sx={{ flexShrink: 0, whiteSpace: "nowrap" }}>HTTPS certificate</Typography>
      <Chip size="small" label={label} title={label} sx={{ minWidth: 0 }} color={certificate?.available ? colors[certificate.status] || "default" : "default"} />
    </Box>
  );
}
CertificateStatus.propTypes = { vendorId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired };
