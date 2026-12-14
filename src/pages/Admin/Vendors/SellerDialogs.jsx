/* eslint-disable react/prop-types */
import { useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import { editSeller, importSellers, sellerError } from "../../../service/VendorManagementService";
import { parseCsvText } from "../../../utils/catalogCsvImport";
import { downloadSellerFile, sellerName } from "./sellerDirectory";

export function EditSellerDialog({ seller, onClose, onSaved }) {
  const [contact, setContact] = useState({ f_name: seller.firstName ?? "", l_name: seller.lastName ?? "", email: seller.email ?? "", phone: seller.phone ?? "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await editSeller(seller.id, Object.fromEntries(Object.entries(contact).map(([field, value]) => [field, value.trim()])));
      onSaved();
    } catch (failure) {
      setError(sellerError(failure, "Could not save seller details."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="edit-seller-title">
      <form onSubmit={save}>
        <DialogTitle id="edit-seller-title">Edit {sellerName(seller)}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {[["f_name", "First name", "text"], ["l_name", "Last name", "text"], ["email", "Email address", "email"], ["phone", "Mobile number", "tel"]].map(([field, label, type]) => (
              <TextField key={field} required fullWidth size="small" type={type} label={label} value={contact[field]} disabled={saving}
                onChange={(event) => setContact({ ...contact, [field]: event.target.value })} />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

const requiredColumns = ["f_name", "l_name", "email", "phone", "shop_name", "slug"];
const columns = [...requiredColumns, "address_line1", "city", "district"];

export function ImportSellersDialog({ onClose, onImported }) {
  const [rows, setRows] = useState([]);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function chooseFile(event) {
    const file = event.target.files?.[0];
    setRows([]);
    setResults(null);
    setError("");
    if (!file) return;
    setPending(true);
    try {
      const { headers, records } = parseCsvText(await file.text(), (header) => header.trim().toLowerCase());
      const missing = requiredColumns.filter((column) => !headers.includes(column));
      if (missing.length) throw new Error(`Missing columns ${missing.join(", ")}.`);
      if (new Set(headers).size !== headers.length) throw new Error("Each column header must be unique.");
      if (!records.length || records.length > 100) throw new Error("Include 1 to 100 seller rows per CSV.");
      setRows(records.map(({ raw }) => Object.fromEntries(columns.map((column) => [column, raw[column] || undefined]))));
    } catch (failure) {
      setError(failure.message || "Could not read the selected CSV.");
    } finally {
      setPending(false);
    }
  }

  async function submit() {
    setPending(true);
    setError("");
    const processed = [];
    try {
      for (let start = 0; start < rows.length; start += 10) {
        const imported = await importSellers(rows.slice(start, start + 10));
        processed.push(...imported.map((entry) => ({ ...entry, row: entry.row + start })));
        setResults([...processed]);
      }
    } catch (failure) {
      setResults([...processed]);
      setError(sellerError(failure, `Could not confirm the import starting at row ${processed.length + 2}.`));
    } finally {
      if (processed.some(({ id }) => id)) onImported();
      setPending(false);
    }
  }

  const failed = results?.filter(({ error: message }) => message) ?? [];
  return (
    <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="import-sellers-title">
      <DialogTitle id="import-sellers-title">Import Sellers (CSV)</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body2">Use the CSV template to import up to 100 sellers. New accounts start inactive. Sellers can set a password through the password reset flow.</Typography>
          <Button sx={{ alignSelf: "flex-start" }} onClick={() => downloadSellerFile(new Blob([`${columns.join(",")}\n`], { type: "text/csv" }), "seller-import-template.csv")}>
            Download template
          </Button>
          <input aria-label="Seller CSV file" type="file" accept=".csv,text/csv" disabled={pending} onChange={chooseFile} />
          {error && <Alert severity="error">{error}</Alert>}
          {!results && !!rows.length && <Typography variant="body2">{rows.length} seller {rows.length === 1 ? "row" : "rows"} ready to import.</Typography>}
          {results && (
            <Alert severity={failed.length ? "warning" : "success"}>
              Imported {results.length - failed.length} of {rows.length} sellers.
              {!!failed.length && <ul>{failed.map((entry) => <li key={entry.row}>Row {entry.row}. {entry.error}</li>)}</ul>}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>{results ? "Done" : "Close"}</Button>
        <Button variant="contained" onClick={submit} disabled={pending || !rows.length || !!results}>{pending ? "Working…" : "Import sellers"}</Button>
      </DialogActions>
    </Dialog>
  );
}
