/* eslint-disable react/prop-types */
import { useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";
import { editSeller, sellerError } from "../../../service/VendorManagementService";
import { sellerName } from "./sellerDirectory";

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
