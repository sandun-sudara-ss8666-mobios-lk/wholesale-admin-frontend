import PropTypes from "prop-types";
import { Controller, useWatch } from "react-hook-form";
import { Box, FormControlLabel, Switch, TextField, Typography } from "@mui/material";

export default function SmsPlanFeature({ control, disabled }) {
  const enabled = useWatch({ control, name: "SmsEnabled" });
  return (
    <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1, p: 2,
      display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(160px, 0.8fr) minmax(170px, 0.8fr) minmax(220px, 1.2fr)" },
      alignItems: "start", gap: 2 }}>
      <Box>
        <Controller name="SmsEnabled" control={control} render={({ field }) => (
          <FormControlLabel sx={{ my: 0 }} label="SMS notifications" control={
            <Switch name={field.name} inputRef={field.ref} onBlur={field.onBlur}
              checked={Boolean(field.value)} disabled={disabled} onChange={event => field.onChange(event.target.checked)} />
          } />
        )} />
        <Typography variant="caption" color="text.secondary" display="block">Included SMS credits</Typography>
      </Box>
      {enabled && <>
        <Controller name="SmsIncludedCredits" control={control} render={({ field: { ref, ...field }, fieldState: { error } }) => (
          <TextField {...field} inputRef={ref} value={field.value ?? ""} label="SMS credit count" size="small" required fullWidth disabled={disabled}
            inputProps={{ inputMode: "numeric", maxLength: 10 }} error={Boolean(error)} helperText={error?.message} />
        )} />
        <Controller name="SmsDisplayText" control={control} render={({ field: { ref, ...field }, fieldState: { error } }) => (
          <TextField {...field} inputRef={ref} value={field.value ?? ""} label="Display text" placeholder="e.g. 100 SMS credits included"
            size="small" fullWidth disabled={disabled} inputProps={{ maxLength: 255 }} error={Boolean(error)} helperText={error?.message} />
        )} />
        <Box sx={{ gridColumn: { xs: "auto", md: "2 / -1" } }}>
          <Controller name="SmsBundleTopups" control={control} render={({ field }) => (
            <FormControlLabel sx={{ m: 0 }} label={<Typography variant="body2">Allow bundle SMS top-ups</Typography>} control={
              <Switch size="small" name={field.name} inputRef={field.ref} onBlur={field.onBlur}
                checked={Boolean(field.value)} disabled={disabled} onChange={event => field.onChange(event.target.checked)} />
            } />
          )} />
        </Box>
      </>}
    </Box>
  );
}

SmsPlanFeature.propTypes = { control: PropTypes.object.isRequired, disabled: PropTypes.bool };
