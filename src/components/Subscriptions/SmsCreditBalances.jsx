import { useEffect, useState } from "react";
import { Alert, Paper, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { apiGet } from "../../api/apiManager";

export default function SmsCreditBalances() {
  const [state, setState] = useState({ loading: true, error: "", rows: [] });
  useEffect(() => {
    const controller = new AbortController();
    apiGet({ path: "/sms-credits/admin/balances", signal: controller.signal })
      .then(response => setState({ loading: false, error: "", rows: response.data?.data ?? response.data ?? [] }))
      .catch(error => { if (error.name !== "CanceledError" && error.name !== "AbortError") setState({ loading: false, error: "Unable to load SMS balances.", rows: [] }); });
    return () => controller.abort();
  }, []);
  return <Paper variant="outlined" sx={{ mt: 3, p: 2, borderRadius: 2 }}>
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>Reseller SMS balances</Typography>
    {state.loading ? <Skeleton height={100} /> : state.error ? <Alert severity="warning">{state.error}</Alert> : <Table size="small"><TableHead><TableRow><TableCell>Reseller ID</TableCell><TableCell align="right">Allocated</TableCell><TableCell align="right">Used</TableCell><TableCell align="right">Available</TableCell></TableRow></TableHead><TableBody>{state.rows.length ? state.rows.map(row => <TableRow key={row.vendorId}><TableCell>{row.vendorId}</TableCell><TableCell align="right">{Number(row.allocated).toLocaleString()}</TableCell><TableCell align="right">{Number(row.consumed).toLocaleString()}</TableCell><TableCell align="right">{Number(row.balance).toLocaleString()}</TableCell></TableRow>) : <TableRow><TableCell colSpan={4} align="center">No SMS allocations found.</TableCell></TableRow>}</TableBody></Table>}
  </Paper>;
}
