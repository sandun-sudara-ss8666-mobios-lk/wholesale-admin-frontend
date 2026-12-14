/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import {
  Box,
  CheckCircle,
  ClipboardList,
  Clock,
  Download,
  FileText,
  Printer,
  Search,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import {
  exportReport,
  listReports,
  listReportShops,
  previewReport,
  reportError,
} from "../../service/ReportCatalogueService";
import {
  reportPath,
  reportRole,
  sampleReportsPath,
} from "../../config/reportNavigation";
import definitions from "./reportDefinitions.json";
import sources from "./sampleData.json";
import { bal, buildRows, filterOrders, kpis, rules } from "./sampleModel";
import {
  currentMonthInColombo,
  emptyFilters,
  format,
  reportBody,
  reportFields,
  statuses,
  useReportQuery,
} from "./reportUtils";
import { OrderDetails, PayoutDetails, ReportAction } from "./ReportDetails";
import "./prototype.css";
import "./reports.css";

const icons = [ClipboardList, Box, CheckCircle, Wallet];
const numeric = ["money", "number", "percent"];

function Filters({
  report,
  sample,
  draft,
  shops,
  onChange,
  onApply,
  onReset,
  error,
}) {
  const fields = reportFields(report);
  const inventory = report.type === "inventory";
  const list = sample ? sources[report.role] : null;
  const shop = fields.shop && (!sample || report.type !== "audit");
  const input = (key) => ({
    value: draft[key],
    onChange: (event) => onChange(key, event.target.value),
  });
  return (
    <section className="filters" aria-label="Report filters">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onApply();
        }}
      >
        <div className="filter-grid">
          <div className="field">
            <label htmlFor="report-start">Start Date</label>
            <input
              id="report-start"
              type="date"
              disabled={sample && inventory}
              {...input("start")}
            />
          </div>
          <div className="field">
            <label htmlFor="report-end">End Date</label>
            <input
              id="report-end"
              type="date"
              disabled={sample && inventory}
              {...input("end")}
            />
          </div>
          <div className="field">
            <label htmlFor="report-group">
              {shop ? "Dropshipper Shop" : "Product"}
            </label>
            {shop ? (
              sample || shops ? (
                <select id="report-group" {...input("shop")}>
                  <option value="">All Shops</option>
                  {(list
                    ? list.shops.map((name) => ({ id: name, name }))
                    : shops
                  ).map(({ id, name }) => (
                    <option value={id} key={id}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="report-group"
                  type="number"
                  min="1"
                  placeholder="All Shops · ID"
                  {...input("shop")}
                />
              )
            ) : sample ? (
              <select
                id="report-group"
                disabled={!fields.sku}
                {...input("product")}
              >
                <option value="">All Products</option>
                {list.products.map(({ sku, product }) => (
                  <option value={sku} key={sku}>
                    {product}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="report-group"
                type="search"
                disabled={!fields.sku}
                placeholder="All Products · SKU"
                maxLength={150}
                {...input("product")}
              />
            )}
          </div>
          <div className="field">
            <label htmlFor="report-status">
              {inventory ? "Stock Status" : "Order Status"}
            </label>
            {inventory ? (
              <select id="report-status" disabled={!sample} {...input("flag")}>
                <option value="">All Stock</option>
                <option>LOW</option>
                <option>OK</option>
              </select>
            ) : (
              <select
                id="report-status"
                disabled={!fields.options.length}
                {...input("status")}
              >
                <option value="">All Statuses</option>
                {fields.options.map((key) => (
                  <option value={sample ? statuses[key] : key} key={key}>
                    {statuses[key]}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="filter-actions">
            <button className="btn" type="button" onClick={onReset}>
              Reset
            </button>
            <button className="btn primary" type="submit">
              Filter
            </button>
          </div>
        </div>
        <p className="filter-caption">
          {sample
            ? "November 2026 sample snapshot."
            : ["inventory", "audit", "payout"].includes(report.type)
              ? "Dates select recorded events in Asia/Colombo."
              : "Dates select the order cohort and reporting cut-off in Asia/Colombo."}
        </p>
        {!sample && (fields.currency || (fields.shop && fields.sku)) && (
          <details className="advanced">
            <summary>More filters</summary>
            {fields.shop && fields.sku && (
              <label>
                Product SKU{" "}
                <input type="search" maxLength={150} {...input("product")} />
              </label>
            )}
            {fields.currency && (
              <label>
                Currency code{" "}
                <input
                  maxLength={3}
                  placeholder="Default currency"
                  {...input("currency")}
                />
              </label>
            )}
          </details>
        )}
        {error && (
          <p className="report-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

function Overview({
  rows,
  currency,
  sample,
  report,
  filters,
  request,
  reports,
  revision,
}) {
  const settled = reports.find(({ type }) => type === "settlement");
  const lookup =
    !sample && settled && !request.status && !request.sku && !request.search;
  const balanceBody = useMemo(
    () =>
      lookup
        ? {
            ...Object.fromEntries(
              Object.entries(request).filter(([key]) =>
                ["date_from", "date_to", "shop_id", "currency"].includes(key),
              ),
            ),
            report_id: settled.id,
            page: 1,
            limit: 1,
          }
        : null,
    [lookup, request, settled],
  );
  const load = useCallback(
    (signal) => previewReport(balanceBody, signal),
    [balanceBody],
  );
  const balance = useReportQuery(
    balanceBody && JSON.stringify([balanceBody, revision]),
    load,
  );
  const orders = sample
    ? filterOrders(sources[report.role], filters).filter((order) =>
        rows.some((row) => row.status === order.status),
      )
    : [];
  const points = sample
    ? Array.from({ length: 13 }, (_, index) => {
        const day = index + 18,
          date = `2026-11-${day}`;
        return {
          label: `Nov ${day}`,
          cash: orders.reduce(
            (n, row) => n + (row.delivery === date ? row.collected : 0),
            0,
          ),
          refund: orders.reduce(
            (n, row) => n + (row.refund_date === date ? row.refunded : 0),
            0,
          ),
        };
      })
    : rows.map((row) => ({
        label: statuses[row.status] ?? row.status,
        cash: row.collected,
        refund: row.refund,
      }));
  const max = Math.max(
    100,
    ...points.flatMap(({ cash, refund }) => [cash, refund]),
  );
  const x = (i) => 45 + (i * 530) / Math.max(1, points.length - 1);
  const y = (n) => 169 - (n * 140) / max;
  const series = (key) =>
    points.map((point, i) => `${x(i)},${y(point[key])}`).join(" ");
  const total = (key) =>
    rows.reduce((value, row) => value + Number(row[key] ?? 0), 0);
  const available = sample
    ? bal(orders).available
    : balance.data?.summary.find(
        ({ label }) => label === "Available for Payout",
      )?.value;
  return (
    <div className="dashboard-grid">
      <section className="panel">
        <div className="chart-tabs">
          <span className="selected">Collections &amp; Refunds</span>
          <span>{sample ? "November 2026" : "By order status"}</span>
        </div>
        <div className="chart">
          <svg
            viewBox="0 0 610 200"
            preserveAspectRatio="none"
            role="img"
            aria-label="Collections and refunds"
          >
            {[0, 1, 2, 3].map((step) => (
              <g key={step}>
                <line
                  x1="45"
                  x2="575"
                  y1={y((max * step) / 3)}
                  y2={y((max * step) / 3)}
                  stroke="#e3e9ee"
                />
                <text
                  x="36"
                  y={y((max * step) / 3) + 3}
                  textAnchor="end"
                  fill="#8796a5"
                  fontSize="9"
                >
                  {Intl.NumberFormat("en", { notation: "compact" }).format(
                    (max * step) / 3,
                  )}
                </text>
              </g>
            ))}
            <polyline
              points={series("cash")}
              stroke="#2bb1c4"
              fill="none"
              strokeWidth="2.5"
            />
            <polyline
              points={series("refund")}
              stroke="#df5664"
              fill="none"
              strokeWidth="2.5"
            />
            {points.map((point, i) => (
              <g key={point.label}>
                <title>
                  {point.label}, {format(point.cash, "money", currency)}{" "}
                  collected, {format(point.refund, "money", currency)} refunded
                </title>
                {points.length === 1 && (
                  <>
                    <circle cx={x(i)} cy={y(point.cash)} r="3" fill="#2bb1c4" />
                    <circle
                      cx={x(i)}
                      cy={y(point.refund)}
                      r="3"
                      fill="#df5664"
                    />
                  </>
                )}
                {(!sample || i % 3 === 0) && (
                  <text
                    x={x(i)}
                    y="188"
                    fill="#8190a0"
                    textAnchor="middle"
                    fontSize="9"
                  >
                    {point.label === "Awaiting confirmation"
                      ? "Pending"
                      : point.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
        <div className="chart-legend">
          <span>Customer collected</span>
          <span>Customer refunded</span>
        </div>
      </section>
      <section className="panel">
        <h2>Financial Summary</h2>
        <p className="subtitle">Customer money and merchant balances</p>
        <dl className="financial-rows">
          {[
            ["Customer Collected", total("collected")],
            ["Refunds Deducted", total("refund")],
            ["Net Customer Cash", total("netcash")],
            ["Available for Payout", available],
          ].map(([label, value], i) => (
            <div
              key={label}
              className={`financial-row ${i === 2 ? "total" : ""}`}
            >
              <dt>{label}</dt>
              <dd>{format(value, "money", currency)}</dd>
            </div>
          ))}
        </dl>
        {balance.error && <p className="subtitle">{balance.error}</p>}
      </section>
    </div>
  );
}

function defaultReportFilters(sample) {
  const dates = sample
    ? { start: "2026-11-01", end: "2026-11-30" }
    : currentMonthInColombo();
  return { ...emptyFilters, ...dates };
}

function ReportView({ report, reports, sample, user, canViewLive }) {
  const [applied, setApplied] = useState(() => defaultReportFilters(sample));
  const [draft, setDraft] = useState(applied);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sort, setSort] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [revision, setRevision] = useState(0);
  const [filterError, setFilterError] = useState("");
  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [action, setAction] = useState(null);
  const [notice, setNotice] = useState("");
  const exportController = useRef(null);
  const request = useMemo(
    () => (sample ? null : reportBody(report, applied, page, limit)),
    [report, sample, applied, page, limit],
  );
  const load = useCallback(
    (signal) => previewReport(request, signal),
    [request],
  );
  const result = useReportQuery(
    request && JSON.stringify([request, revision]),
    load,
  );
  const shops = useReportQuery(
    !sample && reportFields(report).shop ? "shops" : null,
    listReportShops,
  );
  const sampleRows = sample
    ? buildRows(report.type, sources[report.role], applied)
    : null;
  const data = sample
    ? {
        rows: sampleRows,
        summary: kpis(report.type, sampleRows),
        total: sampleRows.length,
        currency: "LKR",
      }
    : result.data;
  const columns = definitions.schemas[report.type];
  const currency = data?.currency;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / limit));
  const returnReport = reports.find(({ type }) => type === "returns");
  const displayRows = [...(data?.rows ?? [])];
  const scope =
    report.role === "main"
      ? (sample
          ? applied.shop
          : shops.data?.find(({ id }) => id === request.shop_id)?.name ||
            (request.shop_id && `Shop ${request.shop_id}`)) ||
        "Main Store · All Shops"
      : `${sample ? "Urban Deals" : user.shop?.name || "Dropshipper"} · Your Shop Only`;

  useEffect(() => () => exportController.current?.abort(), []);
  useEffect(() => {
    if (search.trim() === applied.search) return;
    const timer = setTimeout(
      () => {
        setApplied((previous) => ({ ...previous, search: search.trim() }));
        setPage(1);
        setExpanded(null);
      },
      sample ? 0 : 300,
    );
    return () => clearTimeout(timer);
  }, [search, applied.search, sample]);
  useEffect(() => {
    if (result.data && page > pages) setPage(pages);
  }, [result.data, page, pages]);

  const refresh = () => setRevision((value) => value + 1);
  const begin = (kind, detail = {}) => {
    setNotice("");
    setAction({ kind, ...detail });
  };
  function apply(values, term) {
    const filters = { ...values, search: term.trim() };
    try {
      if (filters.start && filters.end && filters.start > filters.end)
        throw new Error("End date must be on or after the start date.");
      if (!sample) reportBody(report, filters, 1, limit);
      setFilterError("");
      setExportError("");
      setApplied(filters);
      setPage(1);
      setExpanded(null);
      refresh();
    } catch (error) {
      setFilterError(error.message);
    }
  }
  async function download() {
    if (exportController.current) return;
    const controller = new AbortController();
    exportController.current = controller;
    setExporting(true);
    setExportError("");
    try {
      const blob = await exportReport(request, controller.signal);
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${report.id}.xlsx`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      const message = await reportError(error);
      if (!controller.signal.aborted) setExportError(message);
    } finally {
      exportController.current = null;
      if (!controller.signal.aborted) setExporting(false);
    }
  }
  if (sort)
    displayRows.sort((a, b) => {
      const l = a[sort.key],
        r = b[sort.key];
      if (l == null || r == null) return Number(l == null) - Number(r == null);
      return (
        sort.direction *
        (numeric.includes(sort.type)
          ? Number(l) - Number(r)
          : String(l).localeCompare(String(r), undefined, { numeric: true }))
      );
    });
  const rows = sample
    ? displayRows.slice((page - 1) * limit, page * limit)
    : displayRows;
  const canExpand = (row) =>
    report.type === "payout" ||
    (sample
      ? ["orders", "financial", "returns"].includes(report.type)
      : Number.isSafeInteger(Number(row.order_pk)) && Number(row.order_pk) > 0);
  const expandable = rows.some(canExpand);
  const overview = report.type === "overview" && data;
  const orderCount = (outcomes) =>
    data.rows.reduce(
      (n, row) =>
        n + (outcomes.includes(format(row.status, "status")) ? row.orders : 0),
      0,
    );
  const summary = data?.summary ?? [];
  return (
    <>
      <div className="breadcrumb">
        <Link to={sample ? sampleReportsPath : reportPath(reports[0])}>
          Reports &amp; Analysis
        </Link>
        <span>/</span>
        {report.title}
      </div>
      <div className="report-heading">
        <div className="heading-left">
          <div className="report-icon">
            <ShoppingBag />
          </div>
          <div>
            <h1>{report.title}</h1>
            <p className="subtitle">{report.subtitle}</p>
          </div>
        </div>
        <div className="buttons">
          {canViewLive && (
            <Link className="btn" to={reportPath(report)}>
              Live report
            </Link>
          )}
          <button
            className="btn print-btn"
            type="button"
            onClick={() => window.print()}
            disabled={!data}
          >
            <Printer />
            Print
          </button>
          {sample ? (
            <a
              className="btn"
              href={`/report-samples/${report.id}.xlsx`}
              download
            >
              <Download />
              Download Excel
            </a>
          ) : (
            <button
              className="btn"
              type="button"
              disabled={!data || exporting || search.trim() !== applied.search}
              onClick={download}
            >
              <Download />
              {exporting ? "Downloading…" : "Download Excel"}
            </button>
          )}
        </div>
      </div>
      <div className="scope-strip">
        <div className="scope-tag">
          Viewing <strong>{scope}</strong>
        </div>
        <span className={`badge ${sample ? "amber" : "green"}`}>
          {sample ? "Fictional sample figures" : "Live report"}
        </span>
      </div>
      {exportError && (
        <p className="alert" role="alert">
          {exportError}
        </p>
      )}
      {notice && (
        <p className="alert" role="status">
          {notice}
        </p>
      )}
      {summary.length > 0 && (
        <section className="kpis" aria-label="Report totals">
          {summary.map(({ label, value, format: kind }, index) => {
            const Icon = icons[index % icons.length];
            return (
              <article key={label} className="kpi">
                <div className="kpi-icon">
                  <Icon />
                </div>
                <div>
                  <div className="kpi-label">{label}</div>
                  <div className={`kpi-value ${value < 0 ? "negative" : ""}`}>
                    {format(value, kind, currency)}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
      {overview && (
        <div className="alert attention">
          <Clock size={18} />
          <strong>
            {orderCount(["Awaiting confirmation"])} awaiting confirmation
          </strong>{" "}
          · {orderCount(["Returned", "Failed delivery"])} delivery exceptions
          {returnReport && (
            <Link to={reportPath(returnReport, sample)}>
              Inspect exceptions →
            </Link>
          )}
        </div>
      )}
      <Filters
        report={report}
        sample={sample}
        draft={draft}
        shops={shops.data}
        error={filterError}
        onChange={(key, value) =>
          setDraft((previous) => ({ ...previous, [key]: value }))
        }
        onApply={() => apply(draft, search)}
        onReset={() => {
          const defaults = defaultReportFilters(sample);
          setDraft(defaults);
          setSearch("");
          setSort(null);
          apply(defaults, "");
        }}
      />
      {overview && (
        <Overview
          rows={data.rows}
          currency={currency}
          sample={sample}
          filters={applied}
          report={report}
          request={request}
          reports={reports}
          revision={revision}
        />
      )}
      {!sample &&
        report.role === "main" &&
        data &&
        ["inventory", "settlement", "payout"].includes(report.type) && (
          <div className="buttons operational">
            {report.type === "inventory" ? (
              <>
                <button
                  type="button"
                  className="btn"
                  onClick={() => begin("movement")}
                >
                  Record stock movement
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => begin("cost")}
                >
                  Set acquisition cost
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={() =>
                  begin("payout", { shopId: request.shop_id, currency })
                }
              >
                Record completed payout
              </button>
            )}
          </div>
        )}
      <section
        className="table-card"
        aria-label="Report results"
        aria-busy={result.loading}
      >
        <div className="table-top">
          <div className="table-title">
            <h2>
              {report.type === "orders"
                ? "Order Details"
                : report.type === "sales"
                  ? "Product Sales Details"
                  : "Report Details"}
            </h2>
            {data && (
              <span className="badge amber">
                {data.total} {data.total === 1 ? "record" : "records"}
              </span>
            )}
          </div>
          <div className="search">
            <Search />
            <input
              aria-label="Search report records"
              placeholder="Search report records..."
              type="search"
              maxLength={150}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        <div className="table-scroll" tabIndex={0} aria-label="Report table">
          <table>
            <thead>
              <tr>
                {expandable && <th scope="col" aria-label="Row details" />}
                <th scope="col">SL</th>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={numeric.includes(column.type) ? "money" : ""}
                    aria-sort={
                      sort?.key === column.key
                        ? sort.direction === 1
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      className="sort-btn"
                      title={
                        sample ? "Sort report rows" : "Sort rows on this page"
                      }
                      onClick={() =>
                        setSort({
                          ...column,
                          direction:
                            sort?.key === column.key ? -sort.direction : 1,
                        })
                      }
                    >
                      {column.label}
                      {sort?.key === column.key &&
                        (sort.direction === 1 ? " ↑" : " ↓")}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data && rows.length > 0 ? (
                rows.flatMap((row, index) => {
                  const label =
                    row.batch ?? row.id ?? (page - 1) * limit + index + 1;
                  const key = `${row.order_pk ?? label}:${index}`;
                  const selected = expanded === key;
                  return [
                    <tr key={key}>
                      {expandable && (
                        <td>
                          {canExpand(row) && (
                            <button
                              type="button"
                              className="expand-btn"
                              aria-label={`Details for ${label}`}
                              aria-expanded={selected}
                              onClick={() => setExpanded(selected ? null : key)}
                            >
                              {selected ? "−" : "+"}
                            </button>
                          )}
                        </td>
                      )}
                      <td>{(page - 1) * limit + index + 1}</td>
                      {columns.map(({ key: field, type }) => {
                        const value = format(
                          row[field],
                          ["followup", "lastcall"].includes(field)
                            ? "time"
                            : type,
                          currency,
                        );
                        const tone = /cancel|return|fail|^low$/i.test(value)
                          ? "red"
                          : /deliver|confirmed|paid|available|^ok$/i.test(
                                value,
                              ) && value !== "Dispatched"
                            ? "green"
                            : /process|hold/i.test(value)
                              ? "purple"
                              : "amber";
                        return (
                          <td
                            key={field}
                            className={
                              numeric.includes(type)
                                ? "money"
                                : ["id", "sku", "batch"].includes(field)
                                  ? "id"
                                  : ""
                            }
                          >
                            {type === "status" && row[field] != null ? (
                              <span className={`badge ${tone}`}>{value}</span>
                            ) : field === "product" ? (
                              <>
                                <span className="product-name">{value}</span>
                                {sample && row.sku && (
                                  <span className="product-sub">
                                    Default variant · {row.sku}
                                  </span>
                                )}
                              </>
                            ) : type === "money" ? (
                              <strong>{value}</strong>
                            ) : (
                              value
                            )}
                          </td>
                        );
                      })}
                    </tr>,
                    selected && (
                      <tr className="row-detail" key={key + ":details"}>
                        <td colSpan={columns.length + 2}>
                          {report.type === "payout" ? (
                            <PayoutDetails
                              row={row}
                              currency={currency}
                              sample={sample}
                            />
                          ) : (
                            <OrderDetails
                              row={row}
                              source={sample && sources[report.role]}
                              main={report.role === "main"}
                              revision={revision}
                              onAction={begin}
                            />
                          )}
                        </td>
                      </tr>
                    ),
                  ];
                })
              ) : (
                <tr>
                  <td
                    className="empty"
                    colSpan={columns.length + (expandable ? 2 : 1)}
                  >
                    {result.loading ? (
                      <span role="status">Loading report…</span>
                    ) : result.error ? (
                      <span role="alert">
                        {result.error}{" "}
                        <button type="button" className="btn" onClick={refresh}>
                          Retry
                        </button>
                      </span>
                    ) : (
                      "No records match these filters. Try resetting the report."
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <div className="page-left">
            <label>
              Rows per page:{" "}
              <select
                value={limit}
                disabled={result.loading}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                  setExpanded(null);
                }}
              >
                {(sample ? [10, 25, 50] : [10, 25, 50, 100, 200]).map(
                  (size) => (
                    <option key={size}>{size}</option>
                  ),
                )}
              </select>
            </label>
            <span>
              {data?.total
                ? `Showing ${(page - 1) * limit + 1} - ${Math.min(page * limit, data.total)} of ${data.total} records`
                : "Showing 0 records"}
            </span>
          </div>
          <div className="page-right">
            <button
              className="expand-btn"
              type="button"
              disabled={page <= 1 || result.loading}
              aria-label="Previous page"
              onClick={() => {
                setPage(page - 1);
                setExpanded(null);
              }}
            >
              ‹
            </button>
            <span className="page-num" aria-label={`Page ${page} of ${pages}`}>
              {page}
            </span>
            <button
              className="expand-btn"
              type="button"
              disabled={page >= pages || result.loading}
              aria-label="Next page"
              onClick={() => {
                setPage(page + 1);
                setExpanded(null);
              }}
            >
              ›
            </button>
          </div>
        </div>
      </section>
      {sample && (
        <>
          <p className="rules">{rules[report.type]}</p>
          <p className="export-note">
            Excel contains the complete, unfiltered sample for this report and
            role.
          </p>
        </>
      )}
      <footer className="page-footer">
        <span>Shops Reports · {report.prototype}</span>
        <span>{sample ? "Fictional business data · LKR" : currency}</span>
      </footer>
      {action && (
        <ReportAction
          action={action}
          onClose={() => setAction(null)}
          onSaved={() => {
            setAction(null);
            setNotice("Report action recorded.");
            refresh();
          }}
          onConflict={refresh}
        />
      )}
    </>
  );
}

function ReportRoute({ user, role, reportUrl, sampleRequested }) {
  const [revision, setRevision] = useState(0);
  const staff = user.roleType === "sub-vendor";
  const sampleCatalogue = reportUrl === sampleReportsPath;
  const wantsSample = sampleRequested || sampleCatalogue || staff;
  const result = useReportQuery(
    wantsSample ? null : `catalogue:${revision}`,
    listReports,
  );
  const sample = wantsSample || Boolean(result.error);
  const granted = new Map(result.data?.map(({ id, type }) => [id, type]));
  const reports = definitions.reports.filter(
    (item) =>
      item.role === role && (sample || granted.get(item.id) === item.type),
  );
  const report = reports.find((item) => reportPath(item) === reportUrl);
  if (!result.loading && !sampleCatalogue && !report && reports.length)
    return <Navigate to={reportPath(reports[0], sampleRequested)} replace />;
  return (
    <section className="report-content" aria-label="Reporting">
      {staff && (
        <p className="alert">
          Live reports require the shop owner’s account. You’re viewing the
          sample reports.
        </p>
      )}
      {result.error && (
        <p className="alert" role="alert">
          {result.error}{" "}
          <button
            className="btn"
            type="button"
            onClick={() => setRevision(revision + 1)}
          >
            Retry live catalogue
          </button>
        </p>
      )}
      {result.loading ? (
        <p role="status">Loading reports…</p>
      ) : sampleCatalogue ? (
        <section className="catalog">
          <h1>All Sample Reports</h1>
          <p className="intro">Explore the November 2026 report samples.</p>
          <div className="catalog-grid">
            {reports.map((item) => (
              <Link
                className="catalog-item"
                key={item.id}
                to={reportPath(item, true)}
              >
                <FileText size={21} />
                <h2>{item.title}</h2>
                <p>{item.subtitle}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : report ? (
        <ReportView
          key={`${report.id}:${sample}`}
          report={report}
          reports={reports}
          sample={sample}
          user={user}
          canViewLive={!staff && wantsSample && sample}
        />
      ) : (
        <p>This account has no live reports available.</p>
      )}
    </section>
  );
}

export default function Reports({ reportUrl, sampleRequested = false }) {
  const user = useSelector((state) => state.auth.userData);
  if (!user) return null;
  const role = reportRole(user);
  if (!role) return <Navigate to="/403" replace />;
  return (
    <ReportRoute
      key={`${user.roleType}:${user.id}`}
      user={user}
      role={role}
      reportUrl={reportUrl}
      sampleRequested={sampleRequested}
    />
  );
}
