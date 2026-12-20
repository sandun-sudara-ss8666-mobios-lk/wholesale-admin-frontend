/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Box, Checkbox, Menu, MenuItem, TableCell, TableRow, Typography } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  Ban, CircleCheck, CirclePause, Download, Eye, MoreHorizontal,
  Plus, RotateCcw, Search, Users,
} from "lucide-react";
import { exportSellers, listSellers, sellerError, updateSellerStatus } from "../../../service/VendorManagementService";
import { confirmDialog } from "../../../utils/swalHelper";
import CategorySetupTable from "../../../components/CategorySetup/CategorySetupTable";
import VendorDetails from "./VendorDetails";
import { catalogueStatuses, downloadSellerFile, sellerCount, sellerDate, sellerName, sellerStatuses, sellerWhatsApp } from "./sellerDirectory";
import "./vendorManagement.css";

const emptyFilters = { search: "", status: "", catalogue: "" };
const statusMetrics = [
  ["", "Total Registered Sellers", Users],
  ["ACTIVE", "Active Sellers", CircleCheck],
  ["INACTIVE", "Inactive Sellers", CirclePause],
  ["SUSPENDED", "Suspended Sellers", Ban],
];
const transitions = {
  ACTIVE: ["Activate", "Make the seller’s storefront available once its domain is ready."],
  INACTIVE: ["Deactivate", "Hide the seller’s storefront while keeping access to the seller dashboard."],
  SUSPENDED: ["Suspend", "Hide the storefront and block the seller and their staff from accessing the seller dashboard."],
};

function SellerMetrics({ counts }) {
  return (
    <div className="seller-metrics" aria-label="Seller counts">
      {statusMetrics.map(([status, label, Icon]) => (
        <div className="seller-metric" data-status={status} key={label}>
          <span className="seller-metric-icon"><Icon size={22} /></span>
          <div><strong>{counts ? sellerCount.format(counts[status || "total"] ?? 0) : "—"}</strong><span>{label}</span></div>
        </div>
      ))}
    </div>
  );
}

const SELLER_COLUMNS = [
  { id: "select", label: "", align: "center", skeleton: "action", sx: { width: 42 } },
  { id: "id", label: "Seller ID", skeleton: "name" },
  { id: "seller", label: "Seller / Business", skeleton: "name" },
  { id: "mobile", label: "Mobile", skeleton: "name" },
  { id: "catalogues", label: "Catalogues", skeleton: "name" },
  { id: "status", label: "Status", skeleton: "name" },
  { id: "activity", label: "Last Activity", skeleton: "name" },
  { id: "actions", label: "Actions", align: "right", skeleton: "action" },
];

function SellerRows({ sellers, catalogueTotal, activeId, checked, error, onCheck, onView, onMenu }) {
  return (
    <>
      {!sellers.length && !error && (
        <TableRow><TableCell colSpan={SELLER_COLUMNS.length} align="center">No sellers match these filters.</TableCell></TableRow>
      )}
      {sellers.map((seller) => (
        <TableRow key={seller.id} hover selected={activeId === seller.id} onClick={() => onView(seller.id)} sx={{ cursor: "pointer" }}>
          <TableCell align="center" onClick={(event) => event.stopPropagation()}>
            <Checkbox size="small" checked={checked.has(seller.id)} onChange={() => onCheck(seller.id)}
              slotProps={{ input: { "aria-label": `Select ${sellerName(seller)}` } }} />
          </TableCell>
          <TableCell sx={{ fontVariantNumeric: "tabular-nums" }}>#{seller.id}</TableCell>
          <TableCell>
            <Box component="strong" sx={{ display: "block", color: "text.primary" }}>{sellerName(seller)}</Box>
            <Typography component="small" variant="caption" color="text.secondary">{seller.shopName || "No shop"}</Typography>
          </TableCell>
          <TableCell>
            {seller.phone || "—"}{sellerWhatsApp(seller.whatsapp) && (
              <a className="seller-whatsapp" href={sellerWhatsApp(seller.whatsapp)} target="_blank" rel="noreferrer"
                onClick={(event) => event.stopPropagation()} aria-label={`Open WhatsApp for ${sellerName(seller)}`}><WhatsAppIcon sx={{ fontSize: 14 }} /></a>
            )}
          </TableCell>
          <TableCell title="Selected products out of all Central Catalog products">{sellerCount.format(seller.selectedProducts)} / {sellerCount.format(catalogueTotal)}</TableCell>
          <TableCell><span className="seller-badge" data-status={seller.status}>{sellerStatuses[seller.status] || seller.status}</span></TableCell>
          <TableCell>{sellerDate(seller.lastActivity)}</TableCell>
          <TableCell align="right" onClick={(event) => event.stopPropagation()}>
            <div className="seller-table-actions">
              <button type="button" className="seller-icon-button" onClick={() => onView(seller.id)} aria-label={`View ${sellerName(seller)}`} title="View seller"><Eye size={14} /></button>
              <button type="button" className="seller-icon-button" onClick={(event) => onMenu({ anchor: event.currentTarget, seller })}
                aria-label={`More actions for ${sellerName(seller)}`} aria-haspopup="menu" title="More actions"><MoreHorizontal size={14} /></button>
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function VendorManagement() {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [checked, setChecked] = useState(new Set());
  const [menu, setMenu] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState(null);
  const requestKey = JSON.stringify([filters, page, limit, revision]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      listSellers({ ...filters, search: filters.search.trim(), page, limit }, controller.signal)
        .then((data) => {
          if (controller.signal.aborted) return;
          const lastPage = Math.max(1, Math.ceil(data.total / limit));
          if (page > lastPage) {
            setPage(lastPage);
          } else {
            setResult({ requestKey, data });
          }
        })
        .catch((error) => {
          if (!controller.signal.aborted) setResult({ requestKey, error: sellerError(error, "Could not load sellers.") });
        });
    }, filters.search ? 250 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filters, page, limit, requestKey]);

  const current = result?.requestKey === requestKey ? result : null;
  const data = current?.data;
  const sellers = data?.sellers ?? [];
  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const counts = data?.counts ?? result?.data?.counts;
  const allChecked = sellers.length > 0 && checked.size === sellers.length;

  function changePage(value) {
    setPage(value);
    setSelectedId(null);
    setChecked(new Set());
    setMenu(null);
  }

  function changeFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value }));
    changePage(1);
  }

  function viewSeller(id) {
    setSelectedId(id);
  }

  function refresh(message) {
    setChecked(new Set());
    setRevision((value) => value + 1);
    if (message) setNotice({ severity: "success", message });
  }

  async function changeStatus(seller, status) {
    setMenu(null);
    const [action, description] = transitions[status];
    const confirmation = await confirmDialog({ titleText: `${action} ${sellerName(seller)}?`, text: description, confirmButtonText: action });
    if (!confirmation.isConfirmed) return;
    setUpdating(true);
    setNotice(null);
    try {
      await updateSellerStatus(seller.id, status);
      refresh(`Seller status changed to ${sellerStatuses[status].toLowerCase()}.`);
    } catch (error) {
      setNotice({ severity: "error", message: sellerError(error, "Could not update seller status.") });
    } finally {
      setUpdating(false);
    }
  }

  async function download() {
    setExporting(true);
    setNotice(null);
    try {
      const blob = await exportSellers({ ...filters, search: filters.search.trim() }, [...checked]);
      downloadSellerFile(blob, "sellers.xlsx");
    } catch (error) {
      setNotice({ severity: "error", message: sellerError(error, "Could not export sellers.") });
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="seller-management" aria-labelledby="seller-page-heading">
      <header className="seller-header">
        <div className="seller-heading"><Users size={32} strokeWidth={1.7} /><div><h1 id="seller-page-heading">Seller Management</h1><p>Manage registered sellers, account status and catalogue information.</p></div></div>
        <div className="seller-header-actions">
          <button type="button" className="seller-button" onClick={download} disabled={exporting || !total}><Download size={16} /> {exporting ? "Exporting…" : checked.size ? `Export (${checked.size})` : "Export"}</button>
          <Link className="seller-button seller-primary" to="/vendors/add-new-vendors"><Plus size={17} /> Add Seller</Link>
        </div>
      </header>
      {notice && <Alert className="seller-notice" severity={notice.severity} onClose={() => setNotice(null)}>{notice.message}</Alert>}

      <div className="seller-layout">
        <div className="seller-directory">
          <SellerMetrics counts={counts} />
          {current?.error && <Alert className="seller-list-error" severity="error" action={<button className="seller-button" type="button" onClick={() => refresh()}>Retry</button>}>{current.error}</Alert>}
          <CategorySetupTable
            title="Sellers"
            countLabel={current?.error ? "Unavailable" : `${sellerCount.format(total)} total sellers`}
            toolbar={(
              <div className="seller-table-toolbar">
                <Checkbox size="small" checked={allChecked} indeterminate={checked.size > 0 && !allChecked}
                  onChange={(_, next) => setChecked(new Set(next ? sellers.map(({ id }) => id) : []))} disabled={!sellers.length}
                  slotProps={{ input: { "aria-label": "Select all sellers on this page" } }} />
                <label className="seller-search"><Search size={16} /><input type="search" maxLength={150} aria-label="Search sellers"
                  placeholder="Search name, mobile, business or ID" value={filters.search} onChange={(event) => changeFilter("search", event.target.value)} /></label>
                <select aria-label="Seller status" value={filters.status} onChange={(event) => changeFilter("status", event.target.value)}>
                  <option value="">All Statuses</option>
                  {Object.entries(sellerStatuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
                </select>
                <select aria-label="Catalogue status" value={filters.catalogue} onChange={(event) => changeFilter("catalogue", event.target.value)}>
                  <option value="">All Catalogues</option>
                  {Object.entries(catalogueStatuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
                </select>
                <select aria-label="Sellers per page" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); changePage(1); }}>
                  {[10, 25, 50, 100].map((value) => <option key={value} value={value}>{value} per page</option>)}
                </select>
                <button type="button" className="seller-reset" onClick={() => { setFilters(emptyFilters); changePage(1); }}><RotateCcw size={15} /> Reset</button>
              </div>
            )}
            columns={SELLER_COLUMNS}
            loading={!current}
            page={Math.min(page, pageCount)}
            totalPages={pageCount}
            onPageChange={changePage}
            footerText={total ? `Showing ${sellerCount.format((page - 1) * limit + 1)}–${sellerCount.format(Math.min(page * limit, total))} of ${sellerCount.format(total)} sellers` : current && !current.error ? "0 sellers" : ""}
          >
            <SellerRows
              sellers={sellers}
              catalogueTotal={data?.catalogueTotal ?? 0}
              activeId={selectedId}
              checked={checked}
              error={current?.error}
              onCheck={(id) => setChecked((previous) => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; })}
              onView={viewSeller}
              onMenu={setMenu}
            />
          </CategorySetupTable>
        </div>
      </div>

      <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)}>
        {menu?.seller.shopId && <MenuItem onClick={() => { viewSeller(menu.seller.id); setMenu(null); }}>View vendor details</MenuItem>}
        {menu && Object.entries(transitions).filter(([status]) => status !== menu.seller.status).map(([status, [label]]) => (
          <MenuItem key={status} disabled={updating} onClick={() => changeStatus(menu.seller, status)}>{label}</MenuItem>
        ))}
      </Menu>
      {selectedId !== null && <VendorDetails vendorId={selectedId} open onClose={() => setSelectedId(null)} />}
    </section>
  );
}
