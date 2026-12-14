/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Checkbox, CircularProgress, Menu, MenuItem, Pagination } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  Ban, CircleCheck, CirclePause, Download, Eye, MoreHorizontal, Pencil,
  Plus, RotateCcw, Search, Upload, Users,
} from "lucide-react";
import { exportSellers, listSellers, sellerError, updateSellerStatus } from "../../../service/VendorManagementService";
import { confirmDialog } from "../../../utils/swalHelper";
import SellerDetailsPanel from "./SellerDetailsPanel";
import { EditSellerDialog, ImportSellersDialog } from "./SellerDialogs";
import { catalogueStatuses, downloadSellerFile, sellerCount, sellerDate, sellerDetailsPath, sellerName, sellerStatuses, sellerWhatsApp } from "./sellerDirectory";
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

function SellerTable({ sellers, catalogueTotal, activeId, checked, loading, error, onCheck, onCheckAll, onView, onEdit, onMenu }) {
  const allChecked = sellers.length > 0 && checked.size === sellers.length;
  return (
    <div className="seller-table-wrap">
      <table className="seller-table" aria-label="Sellers" aria-busy={loading}>
        <thead><tr>
          <th scope="col"><Checkbox size="small" checked={allChecked} indeterminate={checked.size > 0 && !allChecked}
            onChange={onCheckAll} disabled={!sellers.length} slotProps={{ input: { "aria-label": "Select all sellers on this page" } }} /></th>
          {['Seller ID', 'Seller Name / Business Name', 'Mobile Number', 'Catalogues', 'Status', 'Last Activity', 'Actions'].map((label) => <th scope="col" key={label}>{label}</th>)}
        </tr></thead>
        <tbody>
          {loading && <tr><td colSpan={8} className="seller-empty"><CircularProgress size={23} aria-label="Loading sellers" /></td></tr>}
          {!loading && !error && !sellers.length && <tr><td colSpan={8} className="seller-empty">No sellers match these filters.</td></tr>}
          {sellers.map((seller) => (
            <tr key={seller.id} className={activeId === seller.id ? "seller-row-active" : ""} onClick={() => onView(seller.id)}>
              <td onClick={(event) => event.stopPropagation()}>
                <Checkbox size="small" checked={checked.has(seller.id)} onChange={() => onCheck(seller.id)}
                  slotProps={{ input: { "aria-label": `Select ${sellerName(seller)}` } }} />
              </td>
              <td className="seller-id">#{seller.id}</td>
              <td><strong>{sellerName(seller)}</strong><small>{seller.shopName || "No shop"}</small></td>
              <td className="seller-phone">{seller.phone || "—"}{sellerWhatsApp(seller.whatsapp) && (
                <a className="seller-whatsapp" href={sellerWhatsApp(seller.whatsapp)} target="_blank" rel="noreferrer"
                  onClick={(event) => event.stopPropagation()} aria-label={`Open WhatsApp for ${sellerName(seller)}`}><WhatsAppIcon sx={{ fontSize: 14 }} /></a>
              )}</td>
              <td title="Selected products out of all Central Catalog products">{sellerCount.format(seller.selectedProducts)} / {sellerCount.format(catalogueTotal)}</td>
              <td><span className="seller-badge" data-status={seller.status}>{sellerStatuses[seller.status] || seller.status}</span></td>
              <td>{sellerDate(seller.lastActivity)}</td>
              <td>
                <div className="seller-table-actions" onClick={(event) => event.stopPropagation()}>
                  <button type="button" className="seller-icon-button" onClick={() => onView(seller.id)} aria-label={`View ${sellerName(seller)}`} title="View seller"><Eye size={14} /></button>
                  <button type="button" className="seller-icon-button" onClick={() => onEdit(seller)} aria-label={`Edit ${sellerName(seller)}`} title="Edit seller"><Pencil size={14} /></button>
                  <button type="button" className="seller-icon-button" onClick={(event) => onMenu({ anchor: event.currentTarget, seller })}
                    aria-label={`More actions for ${sellerName(seller)}`} aria-haspopup="menu" title="More actions"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
  const [editing, setEditing] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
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
  const selected = sellers.find(({ id }) => id === selectedId) ?? sellers[0];
  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const counts = data?.counts ?? result?.data?.counts;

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
    const panel = document.getElementById("seller-details");
    if (panel && panel.getBoundingClientRect().top >= window.innerHeight) panel.scrollIntoView({ block: "start" });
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
          <button type="button" className="seller-button" onClick={() => setImportOpen(true)}><Upload size={16} /> Import Sellers (CSV)</button>
          <Link className="seller-button seller-primary" to="/vendors/add-new-vendors"><Plus size={17} /> Add Seller</Link>
        </div>
      </header>
      {notice && <Alert className="seller-notice" severity={notice.severity} onClose={() => setNotice(null)}>{notice.message}</Alert>}

      <div className="seller-layout">
        <div className="seller-directory">
          <SellerMetrics counts={counts} />
          <section className="seller-panel seller-list" aria-label="Seller directory">
            <div className="seller-status-tabs" aria-label="Filter by seller status">
              {statusMetrics.map(([status]) => (
                <button type="button" key={status} aria-pressed={filters.status === status} onClick={() => changeFilter("status", status)}>
                  {sellerStatuses[status] || "All Sellers"}{counts && ` (${sellerCount.format(counts[status || "total"] ?? 0)})`}
                </button>
              ))}
            </div>
            <div className="seller-filters">
              <label className="seller-search"><Search size={16} /><input type="search" maxLength={150} aria-label="Search sellers"
                placeholder="Search by name, mobile, business name or seller ID…" value={filters.search} onChange={(event) => changeFilter("search", event.target.value)} /></label>
              <select aria-label="Seller status" value={filters.status} onChange={(event) => changeFilter("status", event.target.value)}>
                <option value="">All Statuses</option>
                {Object.entries(sellerStatuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
              </select>
              <select aria-label="Catalogue status" value={filters.catalogue} onChange={(event) => changeFilter("catalogue", event.target.value)}>
                <option value="">All Catalogues</option>
                {Object.entries(catalogueStatuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
              </select>
              <button type="button" className="seller-reset" onClick={() => { setFilters(emptyFilters); changePage(1); }}><RotateCcw size={15} /> Reset</button>
            </div>

            {current?.error && <Alert className="seller-list-error" severity="error" action={<button className="seller-button" type="button" onClick={() => refresh()}>Retry</button>}>{current.error}</Alert>}
            <SellerTable sellers={sellers} catalogueTotal={data?.catalogueTotal ?? 0} activeId={selected?.id} checked={checked} loading={!current} error={current?.error}
              onCheck={(id) => setChecked((previous) => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; })}
              onCheckAll={(_, next) => setChecked(new Set(next ? sellers.map(({ id }) => id) : []))}
              onView={viewSeller} onEdit={setEditing} onMenu={setMenu} />

            <div className="seller-pagination">
              <span>{total ? `Showing ${sellerCount.format((page - 1) * limit + 1)}–${sellerCount.format(Math.min(page * limit, total))} of ${sellerCount.format(total)} sellers` : current && !current.error ? "0 sellers" : ""}</span>
              <div>
                <select aria-label="Sellers per page" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); changePage(1); }}>
                  {[10, 25, 50, 100].map((value) => <option key={value} value={value}>{value} per page</option>)}
                </select>
                <Pagination shape="rounded" size="small" page={Math.min(page, pageCount)} count={pageCount} disabled={!current}
                  siblingCount={1} boundaryCount={1} onChange={(_, value) => changePage(value)} />
              </div>
            </div>
          </section>
        </div>

        <SellerDetailsPanel key={selected?.id ?? "empty"} seller={selected} catalogueTotal={data?.catalogueTotal ?? 0}
          revision={revision} onEdit={setEditing} onStatus={changeStatus} updating={updating} />
      </div>

      <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)}>
        {menu?.seller.shopId && <MenuItem component={Link} to={sellerDetailsPath(menu.seller.id)} onClick={() => setMenu(null)}>Open full details</MenuItem>}
        {menu && Object.entries(transitions).filter(([status]) => status !== menu.seller.status).map(([status, [label]]) => (
          <MenuItem key={status} disabled={updating} onClick={() => changeStatus(menu.seller, status)}>{label}</MenuItem>
        ))}
      </Menu>
      {editing && <EditSellerDialog seller={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh("Seller details saved."); }} />}
      {importOpen && <ImportSellersDialog onClose={() => setImportOpen(false)} onImported={() => refresh()} />}
    </section>
  );
}
