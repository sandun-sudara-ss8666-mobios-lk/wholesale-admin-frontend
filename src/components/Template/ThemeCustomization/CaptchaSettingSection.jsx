import React, { memo, useMemo, useState } from "react";
import {
  Box,
  Button,
  FormControlLabel,
  Grid,
  Skeleton,
  Switch,
  TextField,
  Typography,
  useTheme,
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

const CaptchaNumberField = memo(({ field, value, onChange }) => (
    <Grid item xs={12} sm={6}>
      <TextField
          label={field.label}
          type="number"
          value={value}
          onChange={(e) => onChange(field.key, Number(e.target.value))}
          fullWidth
          inputProps={field.inputProps}
      />
    </Grid>
));

function CaptchaSettingSection({
                                 captchaSettings,
                                 onCaptchaSettingChange,
                                 loading = false,
                               }) {
  const theme = useTheme();

  const [previewLoading, setPreviewLoading] = useState(false);
  const [captchaData, setCaptchaData] = useState({
    captchaId: "",
    captchaSvg: "",
  });

  const containerSx = useMemo(
      () => ({
        border: 1,
        borderColor: theme.palette.primary.main,
        borderRadius: "10px",
        p: { xs: 2, sm: 3 },
        height: "100%",
        minHeight: "300px",
        display: "flex",
        flexDirection: "column",
      }),
      [theme.palette.primary.main]
  );

  const handleChange = (field, value) => {
    onCaptchaSettingChange(field, value);
  };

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
      <Box sx={containerSx}>
        <Box
            display="flex"
            flexDirection="row"
            flexWrap="wrap"
            justifyContent="space-between"
            alignItems="center"
            gap={1.5}
            mb={3}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Captcha Settings
          </Typography>

          <Button
              variant="outlined"
              onClick={fetchCaptcha}
              disabled={loading || previewLoading}
          >
            {previewLoading ? "Loading..." : "Preview"}
          </Button>
        </Box>

        {loading ? (
            <CaptchaSettingSkeleton />
        ) : (
            <Grid container spacing={2}>
              {CAPTCHA_NUMBER_FIELDS.map((field) => (
                  <CaptchaNumberField
                      key={field.key}
                      field={field}
                      value={captchaSettings[field.key]}
                      onChange={handleChange}
                  />
              ))}

              <Grid
                  item
                  xs={12}
                  sm={6}
                  display="flex"
                  justifyContent={{ xs: "flex-start", sm: "center" }}
                  alignItems="center"
              >
                <FormControlLabel
                    control={
                      <Switch
                          checked={captchaSettings.color}
                          onChange={(e) =>
                              handleChange("color", e.target.checked)
                          }
                      />
                    }
                    label="Enable Colors"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                    label="Ignore Characters"
                    value={captchaSettings.ignoreChars}
                    onChange={(e) =>
                        handleChange("ignoreChars", e.target.value)
                    }
                    fullWidth
                />
              </Grid>

              <Grid item xs={12} display="flex" justifyContent="center">
                {previewLoading ? (
                    <Skeleton variant="rounded" width={220} height={80} />
                ) : (
                    captchaData.captchaSvg && (
                        <Box
                            sx={{ maxWidth: "100%", overflowX: "auto" }}
                            dangerouslySetInnerHTML={{
                              __html: captchaData.captchaSvg,
                            }}
                        />
                    )
                )}
              </Grid>
            </Grid>
        )}
      </Box>
  );
}

export default CaptchaSettingSection;