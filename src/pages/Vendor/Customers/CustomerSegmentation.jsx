import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Container, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { DownloadOutlined, GroupsOutlined, WorkspacePremiumOutlined } from '@mui/icons-material';
import { CustomerSegmentsService } from '../../../service/CustomerSegmentsService';
import ReusableDrawer from '../../../components/Drawer/ReusableDrawer';
import { showAlterToast } from '../../../utils/swalHelper';
import SegmentRuleEditor from './SegmentRuleEditor';
import SegmentCustomerTable from './SegmentCustomerTable';
import CustomerDetailsDrawer from './CustomerDetailsDrawer';
import AttractionsIcon from '@mui/icons-material/Attractions';

const names = ['UNSEGMENTED', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];
const defaultRanges = { BRONZE: [1, 2], SILVER: [3, 5], GOLD: [6, 10], PLATINUM: [10, null] };
const colors = {
  UNSEGMENTED: { border: '#8a94a6', surface: '#f2f3f6', ink: '#384357' },
  BRONZE: { border: '#a95129', surface: '#fff0e7', ink: '#793514' },
  SILVER: { border: '#56748a', surface: '#eaf4f8', ink: '#31546b' },
  GOLD: { border: '#b87907', surface: '#fff5d6', ink: '#805406' },
  PLATINUM: { border: '#6952b3', surface: '#f0eaff', ink: '#51399a' },
};

const ruleLabel = (rule) => {
  if (!rule) return '';
  const parts = [];
  if (rule.frequencyMin !== null || rule.frequencyMax !== null) {
    const range = rule.frequencyMax === null ? `${rule.frequencyMin ?? 0}+` : `${rule.frequencyMin ?? 0}–${rule.frequencyMax}`;
    parts.push(`${range} orders ${rule.frequencyPeriod === 'LAST_30_DAYS' ? 'in the last 30 days' : 'all time'}`);
  }
  if (rule.spendMin !== null) parts.push(`spend ≥ ${Number(rule.spendMin).toLocaleString()} ${rule.spendPeriod === 'LAST_30_DAYS' ? 'in the last 30 days' : 'all time'}`);
  return parts.join(' · ');
};

export default function CustomerSegmentation() {
  const [data, setData] = useState(null);
  const [rules, setRules] = useState([]);
  const [selectedRule, setSelectedRule] = useState(null);
  const [ruleDraft, setRuleDraft] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [segment, setSegment] = useState('ALL');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [ruleError, setRuleError] = useState('');
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [detailLoading, setDetailLoading] = useState(false);
  const detailRequest = useRef(0);
  const rulesLoaded = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const refresh = () => setRefreshKey((value) => value + 1);
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    const timer = setInterval(refresh, 60000);
    window.addEventListener('order-status-changed', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('order-status-changed', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    CustomerSegmentsService.overview({ search: debouncedSearch, segment, page, limit: 10 })
      .then((result) => {
        if (!active) return;
        setData(result);
        if (!rulesLoaded.current) { setRules(result.rules); rulesLoaded.current = true; }
        setError('');
      })
      .catch((cause) => { if (active) setError(cause.response?.data?.message || 'Could not load customer segments.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [debouncedSearch, segment, page, refreshKey]);

  const saveRules = async () => {
    if (!ruleDraft) return;
    if (ruleDraft.frequencyMin === null && ruleDraft.frequencyMax === null && ruleDraft.spendMin === null) {
      setRuleError('Each segment needs at least one enabled criterion.');
      return;
    }
    if (ruleDraft.frequencyMin !== null && ruleDraft.frequencyMax !== null && ruleDraft.frequencyMin > ruleDraft.frequencyMax) {
      setRuleError('Minimum orders cannot exceed maximum orders.');
      return;
    }
    setSaving(true);
    setRuleError('');
    try {
      const result = await CustomerSegmentsService.saveRules(rules.map((rule) => rule.segment === selectedRule ? ruleDraft : rule));
      setRules(result.rules);
      setDirty(false);
      setEditorOpen(false);
      setRuleDraft(null);
      showAlterToast({ icon: 'success', title: `${selectedRule.charAt(0) + selectedRule.slice(1).toLowerCase()} segment rule saved.` });
      setRefreshKey((value) => value + 1);
    } catch (cause) {
      setRuleError(cause.response?.data?.message || 'Could not save segment rules.');
    } finally {
      setSaving(false);
    }
  };

  const loadCustomer = useCallback(async (id) => {
    const request = ++detailRequest.current;
    setDetail(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const result = await CustomerSegmentsService.customer(id);
      if (request === detailRequest.current) setDetail(result);
    } catch (cause) {
      if (request === detailRequest.current) setDetailError(cause.response?.data?.message || 'Could not load customer details.');
    } finally {
      if (request === detailRequest.current) setDetailLoading(false);
    }
  }, []);
  const openCustomer = (id) => {
    setDetailId(id);
    loadCustomer(id);
  };
  const closeCustomer = () => {
    detailRequest.current += 1;
    setDetailId(null);
    setDetail(null);
    setDetailLoading(false);
    setDetailError('');
  };

  const download = async (selectedSegment = segment) => {
    try {
      const blob = await CustomerSegmentsService.exportCsv({ search: debouncedSearch, segment: selectedSegment });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `customer-segments-${selectedSegment.toLowerCase()}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setError(cause.response?.data?.message || 'Could not export customer segments.');
    }
  };

  const changeSegment = (value) => { setSegment(value); setPage(1); };
  const openEditor = (name) => {
    const rule = rules.find((item) => item.segment === name);
    if (!rule) return;
    setSelectedRule(name);
    setRuleDraft({ ...rule });
    setDirty(false);
    setRuleError('');
    setEditorOpen(true);
  };
  const closeEditor = () => {
    setEditorOpen(false);
    setRuleDraft(null);
    setDirty(false);
    setRuleError('');
  };
  const changeRule = (next) => {
    setRuleDraft(next);
    setDirty(true);
    setRuleError('');
  };
  const resetRule = () => {
    const [frequencyMin, frequencyMax] = defaultRanges[selectedRule];
    setRuleDraft((current) => ({ ...current, frequencyMin, frequencyMax, frequencyPeriod: 'LAST_30_DAYS', spendMin: null, spendPeriod: 'LAST_30_DAYS' }));
    setDirty(true);
    setRuleError('');
  };
  return (
    <Container maxWidth={false} sx={{ py: 3, px: { xs: 2, md: 3 }, bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ mb: 3 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <AttractionsIcon color="primary" sx={{ fontSize: 34 }} aria-hidden="true" />
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: 'text.primary' }}>Customer segmentation</Typography>
        </Stack>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>Manage your shop customers by fulfilled orders and spend.</Typography>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }} action={<Button onClick={() => setRefreshKey((value) => value + 1)}>Retry</Button>}>{error}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))', xl: 'repeat(5, minmax(0, 1fr))' }, gap: 2, mb: 3 }}>
        {names.map((name) => {
          const rule = data?.rules?.find((item) => item.segment === name);
          return <Paper key={name} variant="outlined" sx={{ p: 2, borderColor: colors[name].border, borderTop: `5px solid ${colors[name].border}`, bgcolor: colors[name].surface, borderRadius: 2, display: 'flex', flexDirection: 'column' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700, color: colors[name].ink }}>{name.charAt(0) + name.slice(1).toLowerCase()}</Typography>
                {name === 'UNSEGMENTED' ? <GroupsOutlined sx={{ color: colors[name].border }} aria-hidden="true" /> : <WorkspacePremiumOutlined sx={{ color: colors[name].border }} aria-hidden="true" />}
              </Stack>
              <Typography variant="h4" sx={{ fontWeight: 700, my: 1, color: colors[name].ink }}>{loading && !data ? <Skeleton width={90} /> : (data?.counts?.[name] ?? 0).toLocaleString()}</Typography>
              <Typography variant="body2" sx={{ minHeight: 40, color: colors[name].ink }}>{name === 'UNSEGMENTED' ? 'Customers who match no segment rule' : ruleLabel(rule) || 'Loading criteria…'}</Typography>
              <Stack direction="row" gap={1} sx={{ mt: 'auto', pt: 2, flexWrap: 'wrap' }}>
                <Button size="small" variant="contained" sx={{ bgcolor: colors[name].border, '&:hover': { bgcolor: colors[name].ink } }} onClick={() => changeSegment(name)}>View</Button>
                {name !== 'UNSEGMENTED' && <Button size="small" variant="outlined" sx={{ color: colors[name].ink, borderColor: colors[name].border }} onClick={() => openEditor(name)} disabled={!rules.some((item) => item.segment === name)}>Edit rule</Button>}
                <Button size="small" sx={{ ml: 'auto', color: colors[name].ink }} aria-label={`Download ${name} customers`} onClick={() => download(name)}><DownloadOutlined fontSize="small" /></Button>
              </Stack>
            </Paper>;
        })}
      </Box>

      <Box sx={{ mt: 3 }}>
        <SegmentCustomerTable data={data} loading={loading} search={search} onSearch={setSearch} segment={segment} onSegment={changeSegment} page={page} onPage={setPage} onExport={() => download()} onView={openCustomer} />
      </Box>

      <ReusableDrawer
        open={editorOpen}
        onClose={closeEditor}
        mode="edit"
        title={selectedRule ? `Edit ${selectedRule.charAt(0) + selectedRule.slice(1).toLowerCase()} rule` : 'Edit segment rule'}
        subtitle="Set order frequency and spend for this segment."
        headerBadge={dirty ? <Chip label="Unsaved changes" size="small" color="warning" variant="outlined" /> : null}
        size="md"
        bodySx={{ bgcolor: 'background.default' }}
        loading={editorOpen && rules.length === 0 && !error}
        error={ruleError}
        busy={saving}
        secondaryAction={{ label: 'Reset criteria', onClick: resetRule, disabled: !ruleDraft }}
        primaryAction={{ label: 'Save & apply rules', onClick: saveRules, disabled: !dirty, loading: saving }}
      >
        <SegmentRuleEditor rule={ruleDraft} onChange={changeRule} />
      </ReusableDrawer>

      <CustomerDetailsDrawer
        open={detailId !== null}
        onClose={closeCustomer}
        loading={detailLoading}
        error={detailError}
        onRetry={() => loadCustomer(detailId)}
        detail={detail}
        currency={data?.currency || 'LKR'}
      />
    </Container>
  );
}
