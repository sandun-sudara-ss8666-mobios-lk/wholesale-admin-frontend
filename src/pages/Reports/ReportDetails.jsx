/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getReportOrder,
  reportError,
  writeReport,
} from "../../service/ReportCatalogueService";
import { format, useReportQuery } from "./reportUtils";

const amountFields = [
  ["collected", "Collected"],
  ["refunded", "Refunded"],
  ["outbound_fee", "Outbound fee"],
  ["return_fee", "Return fee"],
  ["remitted", "Net bank deposit"],
  ["fee_offset", "Courier fee offset"],
];

export function OrderDetails({ row, source, main, revision, onAction }) {
  const pk = Number(row.order_pk);
  const [retry, setRetry] = useState(0);
  const load = useCallback((signal) => getReportOrder(pk, signal), [pk]);
  const order = useReportQuery(
    source ? null : `${pk}:${revision}:${retry}`,
    load,
  );
  if (source) {
    const item = source.orders.find(({ id }) => id === row.id);
    if (!item) return null;
    return (
      <div className="detail-grid">
        <p>
          <small>Product &amp; Quantity</small>
          {item.product}
          <br />
          {item.qty} × {format(item.unit_sell, "money")}
        </p>
        <p>
          <small>Price Snapshot</small>Store product charge per unit
          <br />
          {format(item.unit_base, "money")}
        </p>
        <p>
          <small>Collection &amp; Earnings</small>
          {item.bucket}
          <br />
          Final earnings: {format(item.earning, "money")}
        </p>
        <p>
          <small>Fulfillment</small>
          {item.courier}
          <br />
          {item.reason === "-" ? "No exception recorded" : item.reason}
        </p>
      </div>
    );
  }
  if (order.loading) return <p role="status">Loading order details…</p>;
  if (order.error)
    return (
      <p role="alert">
        {order.error}{" "}
        <button
          type="button"
          className="btn"
          onClick={() => setRetry(retry + 1)}
        >
          Retry
        </button>
      </p>
    );
  const data = order.data;
  if (!data) return null;
  const currency = data.currency;
  const position = data.ledger?.at(-1)?.position;
  const context = {
    orderId: pk,
    orderNumber: data.order_number,
    currency,
    amounts: data.amounts,
    held: Number(position?.held) > 0,
  };
  return (
    <div className="order-detail">
      <div className="order-detail-heading">
        <h3>Order details {data.order_number}</h3>
        {main ? (
          <div className="buttons">
            <button
              className="btn"
              type="button"
              onClick={() => onAction("hold", context)}
            >
              Manage earnings hold
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => onAction("amounts", context)}
            >
              Record delivery amounts
            </button>
          </div>
        ) : (
          data.status === "PENDING" && (
            <button
              className="btn"
              type="button"
              onClick={() => onAction("call", context)}
            >
              Record customer call
            </button>
          )
        )}
      </div>
      <div className="detail-grid">
        <p>
          <small>Order record</small>
          {pk} · {format(data.status, "status")}
        </p>
        <p>
          <small>Total</small>
          {format(data.total, "money", currency)}
        </p>
        <p>
          <small>Tracking</small>
          {format(data.tracking)}
        </p>
        <p>
          <small>Waybill</small>
          {format(data.waybill)}
        </p>
      </div>
      <details open>
        <summary>Order items ({data.items.length})</summary>
        <ul>
          {data.items.map((item, i) => (
            <li key={i}>
              {item.product} · {item.qty} ×{" "}
              {format(item.unit_price, "money", currency)} · Store charge{" "}
              {format(item.wholesale_unit_charge, "money", currency)} per unit
            </li>
          ))}
        </ul>
      </details>
      <details>
        <summary>Delivery amounts</summary>
        <ul>
          {[["cod_due", "COD due"], ...amountFields].map(([key, label]) => (
            <li key={key}>
              {label} · {format(data.amounts?.[key], "money", currency)}
            </li>
          ))}
        </ul>
      </details>
      <details>
        <summary>Fulfillment history</summary>
        <ul>
          {(data.history ?? []).map((entry, i) => (
            <li key={i}>
              {format(entry.at, "time")} · {format(entry.status, "status")}
            </li>
          ))}
        </ul>
      </details>
      <details>
        <summary>Customer calls</summary>
        <ul>
          {(data.calls ?? []).map((entry, i) => (
            <li key={i}>
              {format(entry.at, "time")} · {entry.outcome} · {entry.note}
              {entry.followup &&
                ` · Follow-up ${format(entry.followup, "time")}`}
            </li>
          ))}
        </ul>
      </details>
      <details>
        <summary>Financial positions</summary>
        {(data.ledger ?? []).map((entry, i) => (
          <details key={i}>
            <summary>
              {format(entry.at, "time")} · {entry.reason}
            </summary>
            <ul>
              {[
                "collected",
                "refund",
                "store",
                "logistics",
                "earning",
                "available",
                "held",
                "awaiting",
                "estimated",
                "bucket",
              ].map((key) => (
                <li key={key}>
                  {key} ·{" "}
                  {format(
                    entry.position?.[key],
                    key === "bucket" ? "status" : "money",
                    currency,
                  )}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </details>
    </div>
  );
}

export function PayoutDetails({ row, currency, sample }) {
  return (
    <div className="detail-grid">
      {[
        [
          "Credits",
          row.credits ??
            (sample ? [{ order_id: row.id, amount: row.released }] : []),
        ],
        ["Deductions", row.debits ?? []],
      ].map(([label, entries]) => (
        <section key={label}>
          <h3>{label}</h3>
          {entries.length ? (
            <ul>
              {entries.map((entry) => (
                <li key={entry.order_id}>
                  Order {entry.order_id} ·{" "}
                  {format(entry.amount, "money", currency)}
                </li>
              ))}
            </ul>
          ) : (
            <p>None recorded.</p>
          )}
        </section>
      ))}
    </div>
  );
}

const actions = {
  call: "Record customer call",
  hold: "Manage earnings hold",
  amounts: "Record delivery amounts",
  cost: "Set acquisition cost",
  movement: "Record stock movement",
  payout: "Record completed payout",
};
function positiveId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1)
    throw new Error("Enter a valid numeric record ID.");
  return id;
}
function amount(value, positive = false) {
  const result = Number(value);
  if (
    !/^\d+(?:\.\d{1,2})?$/.test(value) ||
    result >= 1e13 ||
    (positive && result <= 0)
  )
    throw new Error("Enter a valid amount with up to two decimal places.");
  return result;
}
function reference(value) {
  if (!/^[-A-Za-z0-9_]{1,80}$/.test(value))
    throw new Error(
      "References can contain letters, numbers, hyphens and underscores.",
    );
  return value;
}
function required(value, label) {
  if (!value) throw new Error(`Enter ${label}.`);
  return value;
}

function submitAction(action, form) {
  const value = (key) => String(form.get(key) ?? "").trim();
  const reason = () => required(value("reason"), "a reason");
  const id = action.orderId;
  switch (action.kind) {
    case "call":
      return writeReport(`/reports/orders/${id}/calls`, {
        outcome: value("outcome"),
        note: required(value("note"), "a call note"),
        ...(value("follow_up_at") && {
          follow_up_at: value("follow_up_at") + ":00+05:30",
        }),
      });
    case "hold":
      return writeReport(
        `/reports/orders/${id}/hold`,
        { held: value("held") === "true", reason: reason() },
        "PATCH",
      );
    case "amounts": {
      const body = Object.fromEntries(
        amountFields
          .filter(([key]) => value(key))
          .map(([key]) => [key, amount(value(key))]),
      );
      if (!Object.keys(body).length)
        throw new Error("Enter at least one delivery amount.");
      return writeReport(`/order/${id}/delivery/amounts`, body, "PATCH");
    }
    case "cost": {
      const product = encodeURIComponent(
        required(value("catalog"), "a catalogue product ID"),
      );
      const reorder = value("reorder_level");
      if (
        reorder &&
        (!Number.isSafeInteger(Number(reorder)) || Number(reorder) < 0)
      )
        throw new Error("Reorder level must be a nonnegative whole number.");
      return writeReport(
        `/reports/products/${product}/cost`,
        {
          unit_cost: amount(value("unit_cost")),
          reason: reason(),
          ...(reorder && { reorder_level: Number(reorder) }),
        },
        "PATCH",
      );
    }
    case "movement": {
      const product = encodeURIComponent(
        required(value("catalog"), "a catalogue product ID"),
      );
      const kind = value("kind");
      const quantity = Number(value("quantity"));
      if (
        !Number.isSafeInteger(quantity) ||
        !quantity ||
        (quantity < 0 && kind !== "ADJUSTMENT")
      )
        throw new Error(
          "Enter a nonzero whole quantity. Adjustments can be negative.",
        );
      return writeReport(`/reports/products/${product}/movements`, {
        kind,
        quantity,
        reference: reference(value("reference")),
        reason: reason(),
        ...(value("variant") && { variant: value("variant") }),
        ...(kind === "RESTOCK" && {
          order_id: positiveId(value("returned_order")),
        }),
      });
    }
    case "payout": {
      const allocations = (kind) =>
        form.getAll(kind + "_id").map((id, index) => ({
          order_id: positiveId(id),
          amount: amount(form.getAll(kind + "_amount")[index], true),
        }));
      const credits = allocations("credit"),
        debits = allocations("debit");
      const ids = [...credits, ...debits].map(({ order_id }) => order_id);
      if (new Set(ids).size !== ids.length)
        throw new Error("Use each order ID only once.");
      const sum = (entries) =>
        entries.reduce(
          (n, entry) => n + BigInt(Math.round(entry.amount * 100)),
          0n,
        );
      if (sum(credits) <= sum(debits))
        throw new Error("Credits must exceed deductions.");
      const currency = value("currency").toUpperCase();
      if (!/^[A-Z]{3}$/.test(currency))
        throw new Error("Enter a three-letter currency code.");
      return writeReport("/reports/payouts", {
        shop_id: positiveId(value("shop_id")),
        currency,
        bank_reference: reference(value("bank_reference")),
        credits,
        ...(debits.length && { debits }),
      });
    }
    default:
      throw new Error("Unknown report action.");
  }
}

function AllocationFields({ kind }) {
  const [rows, setRows] = useState(kind === "credit" ? [0] : []);
  const sequence = useRef(0);
  return (
    <fieldset className="allocation-fields">
      <legend>{kind === "credit" ? "Credits" : "Deductions"}</legend>
      {rows.map((id) => (
        <div className="allocation" key={id}>
          <label>
            Order record ID
            <input
              name={kind + "_id"}
              type="number"
              min="1"
              step="1"
              required
            />
          </label>
          <label>
            Amount
            <input
              name={kind + "_amount"}
              type="number"
              min="0.01"
              step="0.01"
              required
            />
          </label>
          {(kind === "debit" || rows.length > 1) && (
            <button
              type="button"
              className="btn"
              onClick={() => setRows(rows.filter((row) => row !== id))}
            >
              Remove
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => setRows([...rows, ++sequence.current])}
      >
        Add {kind === "credit" ? "credit" : "deduction"}
      </button>
    </fieldset>
  );
}

export function ReportAction({ action, onSaved, onClose, onConflict }) {
  const dialog = useRef(null);
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [kind, setKind] = useState("RECEIPT");
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  async function save(event) {
    event.preventDefault();
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      await submitAction(action, new FormData(event.currentTarget));
      onSaved();
    } catch (error) {
      setError(await reportError(error));
      if (error.response?.status === 409) onConflict();
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  const reason = ["hold", "cost", "movement"].includes(action.kind);
  return (
    <dialog
      open={undefined}
      ref={dialog}
      className="report-action"
      aria-labelledby="report-action-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 id="report-action-title">{actions[action.kind]}</h2>
      <form onSubmit={save}>
        {action.orderNumber && (
          <p className="subtitle">Order {action.orderNumber}</p>
        )}
        <fieldset className="action-fields" disabled={busy}>
          {["cost", "movement"].includes(action.kind) && (
            <label>
              Catalogue product ID
              <input name="catalog" maxLength={80} required />
            </label>
          )}
          {action.kind === "call" && (
            <>
              <label>
                Outcome
                <select name="outcome">
                  <option value="NO_ANSWER">No answer</option>
                  <option value="CALL_BACK">Call back</option>
                  <option value="REACHED">Reached</option>
                  <option value="DECLINED">Declined</option>
                </select>
              </label>
              <label>
                Call note
                <textarea name="note" required maxLength={1000} />
              </label>
              <label>
                Follow-up time in Sri Lanka
                <input type="datetime-local" name="follow_up_at" />
              </label>
            </>
          )}
          {action.kind === "hold" && (
            <label>
              Action
              <select name="held" defaultValue={action.held ? "false" : "true"}>
                <option value="true">Apply hold</option>
                <option value="false">Release hold</option>
              </select>
            </label>
          )}
          {action.kind === "amounts" && (
            <>
              <p className="subtitle">
                Enter revised totals. Leave unchanged amounts blank.
              </p>
              {amountFields.map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    name={key}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder={action.amounts?.[key] ?? ""}
                  />
                </label>
              ))}
            </>
          )}
          {action.kind === "cost" && (
            <>
              <label>
                Unit acquisition cost in LKR
                <input
                  name="unit_cost"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                />
              </label>
              <label>
                Reorder level
                <input name="reorder_level" type="number" min="0" step="1" />
              </label>
            </>
          )}
          {action.kind === "movement" && (
            <>
              <label>
                Movement type
                <select
                  name="kind"
                  value={kind}
                  onChange={(event) => setKind(event.target.value)}
                >
                  <option value="RECEIPT">Receipt</option>
                  <option value="ADJUSTMENT">Adjustment</option>
                  <option value="RESTOCK">Restock a return</option>
                </select>
              </label>
              <label>
                Quantity
                <input name="quantity" type="number" step="1" required />
              </label>
              <label>
                Movement reference
                <input name="reference" required maxLength={80} />
              </label>
              <label>
                Variant
                <input name="variant" />
              </label>
              {kind === "RESTOCK" && (
                <label>
                  Returned order record ID
                  <input
                    name="returned_order"
                    type="number"
                    min="1"
                    step="1"
                    required
                  />
                </label>
              )}
            </>
          )}
          {reason && (
            <label>
              Reason
              <textarea name="reason" maxLength={1000} required />
            </label>
          )}
          {action.kind === "payout" && (
            <>
              <label>
                Shop ID
                <input
                  name="shop_id"
                  type="number"
                  min="1"
                  defaultValue={action.shopId}
                  required
                />
              </label>
              <label>
                Currency
                <input
                  name="currency"
                  maxLength={3}
                  defaultValue={action.currency}
                  required
                />
              </label>
              <label>
                Bank reference
                <input name="bank_reference" maxLength={80} required />
              </label>
              <AllocationFields kind="credit" />
              <AllocationFields kind="debit" />
              <label className="confirm-transfer">
                <input type="checkbox" required />I confirm this bank transfer
                has already been completed.
              </label>
            </>
          )}
        </fieldset>
        {error && (
          <p className="report-error" role="alert">
            {error}
          </p>
        )}
        <div className="buttons">
          <button
            className="btn"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="btn primary" disabled={busy} type="submit">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
