import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { showAlterToast } from "../../../utils/swalHelper.js";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { apiGet, apiPost } from "../../../api/apiManager.js";
import {
  CurrencyExchangeOutlined,
  Add,
  Refresh,
  SaveOutlined,
  DeleteOutline,
} from "@mui/icons-material";
import { useForm } from "react-hook-form";
import MTextField from "../../../components/MarketTextField/MTextField.jsx";
import {
  rateCurrencyOptions,
  rateDraftErrors,
} from "../../../utils/exchangeRates.js";

const displayRate = (value) =>
  value !== "" && value != null && Number.isFinite(Number(value))
    ? Number(value).toFixed(2)
    : value;

export default function ExchangeRates() {
  const isSuperAdmin = useSelector(
    (state) =>
      state.auth.userData?.role === "admin" &&
      state.auth.userData?.roleType === "admin",
  );
  const { control } = useForm();
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState({ LKR: "1" });
  const [reference, setReference] = useState(null);
  const [editingCurrency, setEditingCurrency] = useState(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = async (notify = false) => {
    setBusy(true);
    try {
      const result = await apiGet({ path: "/exchange-rates" });
      setSaved(result.data);
      setDraft(result.data.rates);
      if (notify)
        showAlterToast({
          icon: "success",
          title: "Saved exchange rates reloaded.",
        });
    } catch (err) {
      showAlterToast({
        icon: "error",
        title:
          err.response?.data?.message ||
          err.message ||
          "Unable to complete the request.",
      });
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (isSuperAdmin) load();
  }, [isSuperAdmin]);
  const fetchReference = async () => {
    setBusy(true);
    try {
      const result = await apiPost({
        path: "/exchange-rates/reference",
        requestBody: {},
      });
      setReference(result.data);
      showAlterToast({
        icon: "success",
        title:
          "Reference rates fetched for comparison. Saved checkout rates have not changed.",
      });
    } catch (err) {
      showAlterToast({
        icon: "error",
        title:
          err.response?.data?.message ||
          err.message ||
          "Unable to complete the request.",
      });
    } finally {
      setBusy(false);
    }
  };
  const save = async () => {
    setBusy(true);
    try {
      const result = await apiPost({
        path: "/exchange-rates/save",
        requestBody: { version: saved.version, rates: draft },
      });
      setSaved((previous) => ({ ...previous, ...result.data }));
      setDraft(result.data.rates);
      showAlterToast({
        icon: "success",
        title: "Rates saved for all shops. Existing orders are unchanged.",
      });
    } catch (err) {
      showAlterToast({
        icon: "error",
        title:
          err.response?.data?.message ||
          err.message ||
          "Unable to complete the request.",
      });
    } finally {
      setBusy(false);
    }
  };
  if (!isSuperAdmin)
    return (
      <Alert severity="error">
        Only the super admin can manage exchange rates.
      </Alert>
    );
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved?.rates);
  const currencyOptions = rateCurrencyOptions(saved?.supported_currencies);
  const validationErrors = rateDraftErrors(draft, saved?.supported_currencies);
  const hasInvalidRates = Object.keys(validationErrors).length > 0;
  const cardStyle = {
    bgcolor: "background.paper",
    boxShadow: 1,
    borderRadius: 2,
    p: 2,
  };
  return (
    <Container
      maxWidth={false}
      sx={{ minWidth: "100%", minHeight: "100%", py: 2, px: { xs: 2 } }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <CurrencyExchangeOutlined sx={{ fontSize: 30 }} />
        <Typography component="h1" variant="h4" color="textPrimary">
          Currency Exchange Rates
        </Typography>
      </Box>
      <Box sx={{ ...cardStyle, mb: 2 }}>
        <Typography component="h2" variant="h6" sx={{ mb: 1 }}>
          Exchange rate configuration
        </Typography>
        <Typography sx={{ mb: 2 }}>
          Set how many LKR equal one unit of each currency. All shops use these
          shared rates; other currency pairs are calculated from them.
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Updates are manual. Fetching reference rates never changes checkout
          prices. Review your edits, then save.
        </Alert>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchReference}
            disabled={busy || !saved}
          >
            Fetch latest reference rates
          </Button>
          <Button onClick={() => load(true)} disabled={busy}>
            Reload saved rates
          </Button>
          {busy && <CircularProgress size={24} aria-label="Loading rates" />}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Add major global currencies, plus LKR, INR, AED and SAR. Existing
          configured currencies remain available.
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            gap: 2,
          }}
        >
          <Autocomplete
            options={currencyOptions.filter(({ code }) => !(code in draft))}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => option.code === value.code}
            disabled={busy || !saved}
            value={selected}
            onChange={(_, value) => setSelected(value)}
            sx={{ minWidth: 0, width: { xs: "100%", sm: 360 } }}
            renderInput={(params) => (
              <Box>
                <Typography
                  component="label"
                  htmlFor={params.id}
                  variant="subtitle2"
                  fontWeight={400}
                  sx={{ display: "block", mb: 1 }}
                >
                  Currency
                </Typography>
                <TextField
                  {...params}
                  placeholder="Select currency"
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                      fontSize: "0.875rem",
                    },
                  }}
                />
              </Box>
            )}
          />
          <Button
            variant="contained"
            startIcon={<Add />}
            disabled={!selected || busy}
            onClick={() => {
              setDraft((old) => ({ ...old, [selected.code]: "" }));
              setSelected(null);
            }}
          >
            Add currency
          </Button>
        </Box>
      </Box>
      <Box sx={cardStyle}>
        <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
          Configured rates
        </Typography>
        {!saved && !busy && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Load saved rates to start. If loading failed, use Reload saved
            rates.
          </Alert>
        )}
        {saved && !saved.supported_currencies && (
          <Alert severity="error" sx={{ mb: 2 }}>
            The API must be updated to provide supported currency choices before
            rates can be saved.
          </Alert>
        )}
        <TableContainer sx={{ borderRadius: 1 }}>
          <Table
            sx={{ minWidth: 800 }}
            size="small"
            aria-label="Global currency exchange rates"
          >
            <TableHead
              sx={{
                bgcolor: "action.hover",
                "& th": { fontWeight: "bold", py: 1.5 },
              }}
            >
              <TableRow>
                <TableCell>Currency</TableCell>
                <TableCell>Saved rate (LKR)</TableCell>
                <TableCell>New rate (LKR)</TableCell>
                <TableCell>Reference rate / date</TableCell>
                <TableCell>Difference from saved</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.keys(draft)
                .sort()
                .map((code) => {
                  const ref = reference?.rates?.[code];
                  const old = saved?.rates?.[code];
                  const difference =
                    old && ref
                      ? ((Number(ref.rate) / Number(old) - 1) * 100).toFixed(2)
                      : null;
                  return (
                    <TableRow key={code}>
                      <TableCell>
                        <Typography variant="subtitle2">{code}</Typography>
                      </TableCell>
                      <TableCell>
                        {old ? displayRate(old) : "Not configured"}
                      </TableCell>
                      <TableCell>
                        <MTextField
                          control={control}
                          name={`rates.${code}`}
                          value={
                            editingCurrency === code
                              ? draft[code]
                              : displayRate(draft[code])
                          }
                          onChange={(event) =>
                            setDraft((oldDraft) => ({
                              ...oldDraft,
                              [code]: event.target.value,
                            }))
                          }
                          disabled={code === "LKR" || busy}
                          InputProps={{
                            inputProps: {
                              "aria-label": `New ${code} to LKR rate`,
                              onFocus: () => setEditingCurrency(code),
                              onBlur: () => setEditingCurrency(null),
                              inputMode: "decimal",
                              "aria-describedby": validationErrors[code]
                                ? `rate-error-${code}`
                                : undefined,
                              "aria-invalid": Boolean(validationErrors[code]),
                            },
                          }}
                        />
                        {validationErrors[code] && (
                          <Typography
                            id={`rate-error-${code}`}
                            variant="caption"
                            color="error"
                          >
                            {validationErrors[code]}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {code === "LKR" ? (
                          "1.00 (reference currency)"
                        ) : ref ? (
                          <>
                            {displayRate(ref.rate)}
                            <br />
                            <Typography variant="caption">
                              {ref.date}
                            </Typography>
                          </>
                        ) : (
                          "Not available"
                        )}
                      </TableCell>
                      <TableCell>
                        {difference === null ? "—" : `${difference}%`}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          disabled={!ref || code === "LKR" || busy}
                          onClick={() =>
                            setDraft((oldDraft) => ({
                              ...oldDraft,
                              [code]: ref.rate,
                            }))
                          }
                        >
                          Use reference
                        </Button>
                        {code !== "LKR" && !(code in (saved?.rates || {})) && (
                          <Button
                            color="error"
                            size="small"
                            startIcon={<DeleteOutline />}
                            disabled={busy}
                            onClick={() =>
                              setDraft((oldDraft) =>
                                Object.fromEntries(
                                  Object.entries(oldDraft).filter(
                                    ([key]) => key !== code,
                                  ),
                                ),
                              )
                            }
                          >
                            Remove
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
          <Button
            variant="contained"
            startIcon={<SaveOutlined />}
            onClick={save}
            disabled={busy || !saved || !dirty || hasInvalidRates}
          >
            Save rates
          </Button>
        </Box>
        <Typography
          variant="caption"
          color="text.secondary"
          component="p"
          sx={{ mt: 2 }}
        >
          Saved version: {saved?.version ?? "—"}. Last saved:{" "}
          {saved?.updated_at
            ? new Date(saved.updated_at).toLocaleString()
            : "Not yet saved"}
          {saved?.updated_by ? ` by admin #${saved.updated_by}` : ""}. Reference
          source: Frankfurter. Reference observations may be from the latest
          published business date.
        </Typography>
      </Box>
    </Container>
  );
}
