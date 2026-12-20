import { useState } from "react";
import PropTypes from "prop-types";
import { settingsHeaderSx, settingsSectionSx } from "./settingsStyles.js";
import {
  Box,
  Button,
  FormControlLabel,
  Grid,
  Skeleton,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { apiPost } from "../../../api/apiManager.js";

const CAPTCHA_NUMBER_FIELDS = [
  {
    key: "size",
    label: "Size",
    inputProps: { min: 1, max: 10 },
  },
  {
    key: "noise",
    label: "Noise",
    inputProps: { min: 0, max: 10 },
  },
];

const CaptchaSettingSkeleton = () => (
    <Grid container spacing={2}>
      {[1, 2].map((item) => (
          <Grid item xs={12} sm={6} key={item}>
            <Skeleton variant="rounded" height={56} />
          </Grid>
      ))}

      <Grid item xs={12} sm={6}>
        <Skeleton variant="rounded" height={40} />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Skeleton variant="rounded" height={56} />
      </Grid>

      <Grid item xs={12} display="flex" justifyContent="center">
        <Skeleton variant="rounded" width={220} height={80} />
      </Grid>
    </Grid>
);

function CaptchaSettingSection({ captchaSettings, onCaptchaSettingChange, loading = false }) {
  const [previewLoading, setPreviewLoading] = useState(false);
  const [captchaData, setCaptchaData] = useState({
    captchaId: "",
    captchaSvg: "",
  });

  const fetchCaptcha = async () => {
    try {
      setPreviewLoading(true);

      const response = await apiPost({
        path: "/user/captcha/custom",
        requestBody: captchaSettings,
      });

      if (response.status === 200) {
        setCaptchaData({
          captchaId: response.data.data.captchaId,
          captchaSvg: response.data.data.captchaSvg,
        });
      } else {
        console.error("Unexpected response status:", response.status);
      }
    } catch (err) {
      console.error("Error fetching CAPTCHA:", err);
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <Box sx={settingsSectionSx}>
      <Box sx={settingsHeaderSx}>
        <Typography variant="h6" fontWeight={700}>Captcha Settings</Typography>
        <Button variant="outlined" onClick={fetchCaptcha} disabled={loading || previewLoading}>
          {previewLoading ? "Loading..." : "Preview"}
        </Button>
      </Box>
      {loading ? (
        <CaptchaSettingSkeleton />
      ) : (
        <Grid container spacing={2} alignItems="center">
          {CAPTCHA_NUMBER_FIELDS.map((field) => (
            <Grid item xs={6} key={field.key}>
              <TextField
                label={field.label}
                type="number"
                value={captchaSettings[field.key]}
                onChange={(e) => onCaptchaSettingChange(field.key, Number(e.target.value))}
                fullWidth
                size="small"
                inputProps={field.inputProps}
              />
            </Grid>
          ))}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Ignore Characters"
              value={captchaSettings.ignoreChars}
              onChange={(e) => onCaptchaSettingChange("ignoreChars", e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={captchaSettings.color}
                  onChange={(e) => onCaptchaSettingChange("color", e.target.checked)}
                />
              }
              label="Enable Colors"
              sx={{ mr: 0 }}
            />
          </Grid>
          {(previewLoading || captchaData.captchaSvg) && (
            <Grid item xs={12} display="flex" justifyContent="center">
              {previewLoading ? (
                <Skeleton variant="rounded" width={220} height={80} />
              ) : (
                <Box
                  sx={{ maxWidth: "100%", "& svg": { display: "block", maxWidth: "100%", height: "auto" } }}
                  dangerouslySetInnerHTML={{ __html: captchaData.captchaSvg }}
                />
              )}
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
}

CaptchaSettingSection.propTypes = {
  captchaSettings: PropTypes.object.isRequired,
  onCaptchaSettingChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default CaptchaSettingSection;
