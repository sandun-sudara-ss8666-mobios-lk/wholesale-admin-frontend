/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, CircularProgress, Pagination, Tab, Tabs } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  Ban, CalendarDays, CircleCheck, CirclePause, Clock3, ExternalLink, Eye,
  Link2, Mail, MapPin, Package, Pencil, Phone, Store,
} from "lucide-react";
import { getSeller, sellerError } from "../../../service/VendorManagementService";
import { catalogueStatuses, sellerCount, sellerDate, sellerDetailsPath, sellerName, sellerStatuses, sellerWhatsApp } from "./sellerDirectory";

function SellerSummary({ detail, catalogueTotal }) {
  const address = [detail.addressLine1, detail.addressLine2, detail.city, detail.district, detail.zipCode].filter(Boolean);
  const whatsapp = sellerWhatsApp(detail.whatsapp);
  const summary = [
    [Phone, "Mobile Number", <span key="mobile">{detail.phone || "—"}{whatsapp && (
      <a className="seller-whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Open WhatsApp">
        <WhatsAppIcon sx={{ fontSize: 14 }} />
      </a>
    )}</span>],
    [Mail, "Email Address", detail.email || "—"],
    [MapPin, "Address", [...new Set(address)].join(", ") || "—"],
    [CalendarDays, "Registered Date", sellerDate(detail.registeredAt, false)],
    [Clock3, "Last Activity", sellerDate(detail.lastActivity)],
  ];
  return (
    <>
      <dl className="seller-contact">
        {summary.map(([Icon, label, value]) => (
          <div key={label}><dt><Icon size={15} /> {label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <h3 className="seller-catalogue-heading">Catalogue Summary</h3>
      <div className="seller-catalogue-grid">
        <div><Package size={22} /><span>Selected Products<strong>{sellerCount.format(detail.selectedProducts)} / {sellerCount.format(catalogueTotal)}</strong></span></div>
        <div><Store size={22} /><span>Catalogue Status<strong><span className="seller-badge" data-status={detail.catalogueStatus}>{catalogueStatuses[detail.catalogueStatus]}</span></strong></span></div>
        <div><Link2 size={22} /><span>Catalogue Link<strong>{detail.catalogueUrl && detail.status === "ACTIVE" ? (
          <a href={detail.catalogueUrl} target="_blank" rel="noreferrer">{new URL(detail.catalogueUrl).hostname} <ExternalLink size={12} /></a>
        ) : "—"}</strong></span></div>
        <div><Eye size={22} /><span>Product Views<strong>{sellerCount.format(detail.productViews)}</strong></span></div>
      </div>
    </>
  );
}

function CatalogueTab({ detail, page, onPage }) {
  return (
    <div className="seller-detail-tab">
      <div className="seller-detail-caption">{sellerCount.format(detail.selectedProducts)} selected · {sellerCount.format(detail.publishedProducts)} published</div>
      {detail.listings.length ? (
        <ul className="seller-detail-list">
          {detail.listings.map((listing) => (
            <li key={listing.id}>
              <div><strong>{listing.name}</strong><small>Added {sellerDate(listing.addedAt, false)}</small></div>
              <span className="seller-badge" data-status={listing.published ? "PUBLISHED" : "DRAFT"}>{listing.published ? "Published" : "Draft"}</span>
            </li>
          ))}
        </ul>
      ) : <p className="seller-empty">No catalogue products selected.</p>}
      {detail.selectedProducts > 8 && (
        <Pagination size="small" count={Math.ceil(detail.selectedProducts / 8)} page={page} onChange={(_, value) => onPage(value)} />
      )}
    </div>
  );
}

function ActivityTab({ detail }) {
  const activity = [
    ["Last sign-in", detail.lastActivity],
    ["Previous sign-in", detail.previousLogin],
    ["Seller registered", detail.registeredAt],
  ].filter(([, date]) => date);
  return (
    <ul className="seller-detail-list seller-activity">
      {activity.map(([label, date]) => (
        <li key={label}><Clock3 size={16} /><div><strong>{label}</strong><small>{sellerDate(date)}</small></div></li>
      ))}
    </ul>
  );
}

export default function SellerDetailsPanel({ seller, catalogueTotal, revision, onEdit, onStatus, updating }) {
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  const id = seller?.id;
  const requestKey = `${id}:${page}:${revision}:${retry}`;

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    getSeller(id, page, controller.signal)
      .then((detail) => {
        if (!controller.signal.aborted) setResult({ requestKey, detail });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ requestKey, error: sellerError(error, "Could not load seller details.") });
      });
    return () => controller.abort();
  }, [id, page, requestKey]);

  const current = result?.requestKey === requestKey ? result : null;
  const detail = current?.detail;
  const summary = detail || seller;

  return (
    <aside className="seller-panel seller-details" id="seller-details" aria-labelledby="seller-details-title">
      <div className="seller-details-heading">
        <h2 id="seller-details-title">Seller Details</h2>
        {seller?.shopId && (
          <Link className="seller-icon-button" to={sellerDetailsPath(id)} aria-label="Open full seller details" title="Open full seller details"><ExternalLink size={15} /></Link>
        )}
      </div>
      {!summary ? <p className="seller-empty">Select a seller to view their details.</p> : (
        <>
          <div className="seller-profile">
            <div className="seller-avatar" aria-hidden="true"><Store size={32} strokeWidth={1.8} /></div>
            <div><h3>{sellerName(summary)}</h3><p>{summary.shopName || "No shop"}</p><small>Seller ID #{id}</small>
              <span className="seller-badge" data-status={summary.status}>{sellerStatuses[summary.status] || summary.status}</span>
            </div>
          </div>
          <Tabs className="seller-detail-tabs" value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth" aria-label="Seller details">
            {["Summary", "Catalogue", "Activity History"].map((label, index) => (
              <Tab key={label} label={label} id={`seller-tab-${index}`} aria-controls={`seller-tab-body-${index}`} />
            ))}
          </Tabs>
          <div id={`seller-tab-body-${tab}`} role="tabpanel" aria-labelledby={`seller-tab-${tab}`} aria-busy={!current}>
            {!current ? <div className="seller-loading"><CircularProgress size={22} aria-label="Loading seller details" /></div> : current.error ? (
              <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => setRetry((value) => value + 1)}>Retry</Button>}>{current.error}</Alert>
            ) : (
              <>
                {tab === 0 && <SellerSummary detail={detail} catalogueTotal={catalogueTotal} />}
                {tab === 1 && <CatalogueTab detail={detail} page={page} onPage={setPage} />}
                {tab === 2 && <ActivityTab detail={detail} />}
              </>
            )}
          </div>
          <div className="seller-detail-actions">
            <button type="button" className="seller-button" onClick={() => onEdit(summary)} disabled={updating}><Pencil size={15} /> Edit Seller</button>
            {summary.status !== "SUSPENDED" && <button type="button" className="seller-button seller-warn" onClick={() => onStatus(summary, "SUSPENDED")} disabled={updating}><CirclePause size={15} /> Suspend</button>}
            {summary.status !== "INACTIVE" && <button type="button" className="seller-button seller-danger" onClick={() => onStatus(summary, "INACTIVE")} disabled={updating}><Ban size={15} /> Deactivate</button>}
            {summary.status !== "ACTIVE" && <button type="button" className="seller-button seller-success" onClick={() => onStatus(summary, "ACTIVE")} disabled={updating}><CircleCheck size={15} /> Activate</button>}
          </div>
        </>
      )}
    </aside>
  );
}
