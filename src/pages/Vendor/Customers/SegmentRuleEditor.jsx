import PropTypes from 'prop-types';
import { Box, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';

const periodOptions = [
  { value: 'MONTH', label: 'Current calendar month' },
  { value: 'ALL_TIME', label: 'All time' },
];

export default function SegmentRuleEditor({ rule, onChange }) {
  if (!rule) return null;
  const frequencyEnabled = rule.frequencyMin !== null || rule.frequencyMax !== null;
  const spendEnabled = rule.spendMin !== null;
  const update = (field, value) => onChange({ ...rule, [field]: value });
  const numberValue = (value) => value === null ? '' : value;
  const numericChange = (field) => (event) => {
    const value = event.target.value;
    update(field, value === '' ? null : Number(value));
  };

  return (
    <Box component="section" aria-labelledby="segment-rules-heading">

      <Stack gap={2} sx={{ mt: 3 }}>
        <Box sx={{ border: 1, borderColor: 'divider', bgcolor: 'background.paper', borderRadius: 2, p: 2 }}>
          <FormControlLabel control={<Switch checked={frequencyEnabled} onChange={(event) => onChange({
            ...rule, frequencyMin: event.target.checked ? 1 : null, frequencyMax: null,
          })} />} label={<Typography color="text.primary" sx={{ fontWeight: 700 }}>Order frequency</Typography>} />
          {frequencyEnabled && (
            <Stack direction={{ xs: 'column', sm: 'row' }} flexWrap="wrap" gap={1.5} sx={{ mt: 1.5 }}>
              <TextField label="Minimum orders" type="number" size="small" value={numberValue(rule.frequencyMin)} onChange={numericChange('frequencyMin')} slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: '1 1 145px' }} />
              <TextField label="Maximum orders (optional)" type="number" size="small" value={numberValue(rule.frequencyMax)} onChange={numericChange('frequencyMax')} slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: '1 1 145px' }} />
              <TextField select label="Count period" size="small" value={rule.frequencyPeriod} onChange={(event) => update('frequencyPeriod', event.target.value)} sx={{ flex: '1 1 180px' }}>
                {periodOptions.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
              </TextField>
            </Stack>
          )}
        </Box>

        <Box sx={{ border: 1, borderColor: 'divider', bgcolor: 'background.paper', borderRadius: 2, p: 2 }}>
          <FormControlLabel control={<Switch checked={spendEnabled} onChange={(event) => update('spendMin', event.target.checked ? 0 : null)} />} label={<Typography color="text.primary" sx={{ fontWeight: 700 }}>Total spend</Typography>} />
          {spendEnabled && (
            <Stack direction={{ xs: 'column', sm: 'row' }} flexWrap="wrap" gap={1.5} sx={{ mt: 1.5 }}>
              <TextField label="Minimum spend" type="number" size="small" value={numberValue(rule.spendMin)} onChange={numericChange('spendMin')} slotProps={{ htmlInput: { min: 0, step: 0.01 } }} sx={{ flex: '1 1 145px' }} />
              <TextField select label="Spend period" size="small" value={rule.spendPeriod} onChange={(event) => update('spendPeriod', event.target.value)} sx={{ flex: '1 1 180px' }}>
                {periodOptions.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
              </TextField>
            </Stack>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

SegmentRuleEditor.propTypes = {
  rule: PropTypes.object,
  onChange: PropTypes.func.isRequired,
};
