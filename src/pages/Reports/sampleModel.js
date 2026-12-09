// Calculations for the fictional data supplied with the report prototypes.
const c = (key, label, type = "text", width = 19) => ({
  key,
  label,
  type,
  width,
});
const schemas = {
  overview: [
    c("status", "Order Status", "status", 25),
    c("orders", "Orders", "number", 11),
    c("units", "Units", "number", 10),
    c("collected", "Cash Collected", "money"),
    c("refund", "Customer Refunds", "money"),
    c("netcash", "Net Customer Cash", "money"),
    c("store", "Store Product Charges", "money"),
    c("logistics", "Logistics Cost", "money"),
    c("earning", "Realized Earnings", "money"),
  ],
  performance: [
    c("shop", "Dropshipper Shop", "text", 24),
    c("orders", "Orders", "number", 10),
    c("confirmed", "Confirmed", "number", 12),
    c("confirmrate", "Confirmation Rate", "percent", 17),
    c("delivered", "Delivered", "number", 12),
    c("attempted", "Completed Outcomes", "number", 20),
    c("success", "Delivery Success", "percent", 18),
    c("returns", "Returned", "number", 12),
    c("cancelled", "Cancelled", "number", 12),
    c("earning", "Realized Earnings", "money", 20),
  ],
  inventory: [
    c("sku", "SKU", "text", 15),
    c("product", "Product", "text", 25),
    c("opening", "Opening Units", "number", 15),
    c("receipts", "Receipts", "number", 12),
    c("sent", "Sent Out", "number", 12),
    c("restocked", "Restocked", "number", 13),
    c("onhand", "On Hand", "number", 12),
    c("reserved", "Reserved", "number", 12),
    c("available", "Available", "number", 12),
    c("reorder", "Reorder Level", "number", 16),
    c("flag", "Stock Status", "status", 16),
  ],
  dispatch: [
    c("id", "Order ID", "text", 16),
    c("shop", "Shop", "text", 22),
    c("product", "Product", "text", 26),
    c("qty", "Total Qty", "number", 12),
    c("status", "Status", "status", 25),
    c("courier", "Courier", "text", 20),
    c("tracking", "Tracking Number", "text", 20),
    c("date", "Dispatch Date", "date", 17),
    c("action", "Next Action", "text", 22),
  ],
  courier: [
    c("courier", "Courier", "text", 24),
    c("collected", "Customer COD Collected", "money", 25),
    c("remitted", "Gross COD Remitted", "money", 24),
    c("fees", "Fee Offsets", "money", 18),
    c("deposit", "Net Bank Deposit", "money", 22),
    c("outstanding", "Collected Not Remitted", "money", 25),
    c("expected", "Dispatched COD Expected", "money", 27),
  ],
  profit: [
    c("sku", "SKU", "text", 15),
    c("product", "Product", "text", 26),
    c("units", "Retained Units", "number", 17),
    c("store", "Store Product Charges", "money", 25),
    c("acquisition", "Acquisition Cost", "money", 22),
    c("contribution", "Product Contribution", "money", 25),
    c("margin", "Margin", "percent", 15),
  ],
  audit: [
    c("date", "Event Date", "date", 17),
    c("time", "Time", "text", 12),
    c("actor", "Staff Member", "text", 23),
    c("entity", "Entity", "text", 18),
    c("action", "Action", "text", 25),
    c("before", "Before", "text", 24),
    c("after", "After", "status", 24),
    c("reason", "Reason / Evidence", "text", 54),
  ],
  confirmation: [
    c("id", "Order ID", "text", 16),
    c("customer", "Customer", "text", 22),
    c("phone", "Masked Phone", "text", 20),
    c("status", "Outcome", "status", 27),
    c("calls", "Call Attempts", "number", 16),
    c("lastcall", "Last Call", "text", 23),
    c("followup", "Follow-up Due", "text", 23),
    c("note", "Note", "text", 32),
  ],
  customers: [
    c("customer", "Customer", "text", 24),
    c("city", "City", "text", 17),
    c("orders", "Orders", "number", 12),
    c("delivered", "Delivered", "number", 13),
    c("exceptions", "Return / Failed / Cancelled", "number", 30),
    c("spend", "Retained Product Spend", "money", 27),
    c("date", "Last Order Date", "date", 19),
  ],
  orders: [
    c("id", "Order ID", "text", 16),
    c("shop", "Shop", "text", 22),
    c("product", "Product & Variant", "text", 27),
    c("qty", "Total Qty", "number", 12),
    c("status", "Order Status", "status", 26),
    c("date", "Created Date", "date", 18),
    c("delivery", "Delivery Date", "date", 18),
    c("customer", "Buyer", "text", 23),
    c("city", "City", "text", 15),
    c("billed", "Order Value", "money", 20),
    c("tracking", "Tracking Number", "text", 20),
  ],
  sales: [
    c("sku", "SKU", "text", 15),
    c("product", "Product & Variant", "text", 27),
    c("orders", "Orders", "number", 11),
    c("units", "Units Retained", "number", 17),
    c("returns", "Returned Units", "number", 17),
    c("gross", "Gross Product Sales", "money", 24),
    c("discount", "Discounts", "money", 17),
    c("refund", "Product Refunds", "money", 21),
    c("net", "Net Product Sales", "money", 23),
    c("store", "Store Product Charges", "money", 25),
    c("margin", "Product Margin", "money", 20),
  ],
  financial: [
    c("id", "Order ID", "text", 16),
    c("shop", "Shop", "text", 22),
    c("status", "Outcome", "status", 25),
    c("collected", "Customer Collected", "money", 23),
    c("refund", "Refunded", "money", 17),
    c("store", "Store Product Charges", "money", 25),
    c("logistics", "Logistics Cost", "money", 19),
    c("earning", "Final Earnings", "money", 20),
    c("bucket", "Earnings Status", "status", 31),
  ],
  settlement: [
    c("shop", "Shop", "text", 24),
    c("opening", "Opening Balance", "money", 22),
    c("released", "Released Credits", "money", 22),
    c("loss", "Return / Failure Debits", "money", 27),
    c("paid", "Payouts Completed", "money", 24),
    c("available", "Available Closing", "money", 24),
    c("held", "Held Earnings", "money", 20),
    c("awaiting", "Awaiting Remittance", "money", 25),
    c("estimated", "Estimated Earnings", "money", 24),
  ],
  payout: [
    c("batch", "Payout Batch", "text", 19),
    c("shop", "Shop", "text", 23),
    c("date", "Payout Date", "date", 19),
    c("id", "Orders Included", "text", 20),
    c("released", "Released Credit", "money", 21),
    c("deductions", "Batch Deductions", "money", 23),
    c("paid", "Amount Transferred", "money", 24),
    c("reference", "Bank Reference", "text", 27),
    c("status", "Status", "status", 16),
  ],
  returns: [
    c("id", "Order ID", "text", 16),
    c("shop", "Shop", "text", 22),
    c("status", "Outcome", "status", 25),
    c("reason", "Reason", "text", 31),
    c("refund", "Customer Refund", "money", 22),
    c("reversed", "Product Charge Reversed", "money", 28),
    c("logistics", "Logistics Charged", "money", 23),
    c("earning", "Earnings Impact", "money", 22),
    c("stock", "Stock Action", "text", 29),
  ],
};
const sum = (r, k) => r.reduce((s, o) => s + (Number(o[k]) || 0), 0);
const groups = (rows, key) =>
  Object.entries(rows.reduce((a, o) => ((a[o[key]] ??= []).push(o), a), {}));
const bal = (r) => {
  const released = sum(
      r.filter((o) => ["Available", "Paid"].includes(o.bucket)),
      "earning",
    ),
    loss = sum(
      r.filter((o) => o.bucket === "Return / failure deduction"),
      "earning",
    ),
    paid = sum(
      r.filter((o) => o.bucket === "Paid"),
      "earning",
    );
  return {
    released,
    loss,
    paid,
    available: released + loss - paid,
    held: sum(
      r.filter((o) => o.bucket === "On hold"),
      "earning",
    ),
    awaiting: sum(
      r.filter((o) => o.bucket === "Awaiting collection"),
      "earning",
    ),
    estimated: sum(r, "estimated"),
  };
};
const events = [
  [
    "2026-11-18",
    "09:10",
    "Store Admin",
    "SKU-001",
    "Catalogue edit",
    "3,400.00",
    "3,500.00",
    "New orders only; historical prices preserved",
  ],
  [
    "2026-11-25",
    "14:00",
    "Finance Officer",
    "PAY-1101",
    "Payout approved",
    "Approved",
    "Paid",
    "Bank reference BANK-UD-1125",
  ],
  [
    "2026-11-27",
    "16:20",
    "Risk Reviewer",
    "ORD-1005",
    "Hold applied",
    "Awaiting collection",
    "On hold",
    "Address review; remitted 29 Nov",
  ],
  [
    "2026-11-27",
    "16:30",
    "Risk Reviewer",
    "ORD-1014",
    "Hold applied",
    "Awaiting collection",
    "On hold",
    "Customer dispute; remitted 29 Nov",
  ],
  [
    "2026-11-28",
    "11:00",
    "Returns Officer",
    "ORD-1009",
    "Return and refund",
    "Delivered",
    "Returned",
    "Full refund; logistics debit 650.00",
  ],
  [
    "2026-11-28",
    "11:20",
    "Returns Officer",
    "ORD-1019",
    "Return and refund",
    "Delivered",
    "Returned",
    "Full refund; logistics debit 700.00",
  ],
  [
    "2026-11-28",
    "11:40",
    "Returns Officer",
    "ORD-1028",
    "Return and refund",
    "Delivered",
    "Returned",
    "Full refund; logistics debit 750.00",
  ],
].map((a) =>
  Object.fromEntries(
    [
      "date",
      "time",
      "actor",
      "entity",
      "action",
      "before",
      "after",
      "reason",
    ].map((k, i) => [k, a[i]]),
  ),
);
function filterOrders(source, f = {}) {
  return source.orders.filter(
    (o) =>
      (!f.start || o.placed >= f.start) &&
      (!f.end || o.placed <= f.end) &&
      (!f.shop || o.shop === f.shop) &&
      (!f.status || o.status === f.status) &&
      (!f.product || o.sku === f.product),
  );
}
function buildRows(type, source, f = {}) {
  const r = filterOrders(source, f);
  const g = (key) => groups(r, key);
  const track = (o) =>
    ["Delivered", "Dispatched", "Returned", "Failed delivery"].includes(
      o.status,
    )
      ? "TRK-" + o.id.slice(-4)
      : "";
  let rows = [];
  if (type === "overview")
    rows = g("status").map(([status, a]) => ({
      status,
      orders: a.length,
      units: sum(a, "qty"),
      collected: sum(a, "collected"),
      refund: sum(a, "refunded"),
      netcash: sum(a, "collected") - sum(a, "refunded"),
      store: sum(a, "store_charge"),
      logistics: sum(a, "logistics"),
      earning: sum(a, "earning"),
    }));
  if (type === "performance")
    rows = g("shop").map(([shop, a]) => {
      const confirmed = a.filter(
          (o) => !["Awaiting confirmation", "Cancelled"].includes(o.status),
        ).length,
        delivered = a.filter((o) => o.status === "Delivered").length,
        attempted = a.filter((o) =>
          ["Delivered", "Returned", "Failed delivery"].includes(o.status),
        ).length;
      return {
        shop,
        orders: a.length,
        confirmed,
        confirmrate: confirmed / a.length,
        delivered,
        attempted,
        success: attempted ? delivered / attempted : null,
        returns: a.filter((o) => o.status === "Returned").length,
        cancelled: a.filter((o) => o.status === "Cancelled").length,
        earning: sum(a, "earning"),
      };
    });
  if (type === "inventory")
    rows = source.products
      .filter((p) => !f.product || p.sku === f.product)
      .map((p) => {
        const a = source.orders.filter((o) => o.sku === p.sku),
          sent = sum(
            a.filter((o) =>
              [
                "Delivered",
                "Returned",
                "Failed delivery",
                "Dispatched",
              ].includes(o.status),
            ),
            "qty",
          ),
          restocked = sum(
            a.filter((o) => o.status === "Returned"),
            "qty",
          ),
          reserved = sum(
            a.filter((o) => ["Confirmed", "Processing"].includes(o.status)),
            "qty",
          );
        return {
          sku: p.sku,
          product: p.product,
          opening: 100,
          receipts: 20,
          sent,
          restocked,
          onhand: 120 - sent + restocked,
          reserved,
          available: 120 - sent + restocked - reserved,
          reorder: 115,
          flag: 120 - sent + restocked - reserved < 115 ? "LOW" : "OK",
        };
      })
      .filter((o) => !f.flag || o.flag === f.flag);
  if (type === "dispatch")
    rows = r
      .filter((o) =>
        ["Confirmed", "Processing", "Dispatched", "Failed delivery"].includes(
          o.status,
        ),
      )
      .map((o) => ({
        ...o,
        date: o.status === "Dispatched" ? "2026-11-29" : "",
        tracking: track(o),
        action:
          o.status === "Failed delivery"
            ? "Arrange return"
            : o.status === "Dispatched"
              ? "Track delivery"
              : "Pick / pack",
      }));
  if (type === "courier")
    rows = g("courier").map(([courier, a]) => {
      const collected = sum(a, "collected"),
        remitted = sum(a, "gross_remitted"),
        fees = sum(
          a.filter((o) => o.remit !== "-" || o.status === "Failed delivery"),
          "logistics",
        );
      return {
        courier,
        collected,
        remitted,
        fees,
        deposit: remitted - fees,
        outstanding: collected - remitted,
        expected: sum(
          a.filter((o) => o.status === "Dispatched"),
          "billed",
        ),
      };
    });
  if (type === "profit")
    rows = source.products
      .filter((p) => !f.product || p.sku === f.product)
      .map((p) => {
        const a = r.filter((o) => o.sku === p.sku),
          store = sum(a, "store_charge"),
          acquisition = sum(a, "acquisition");
        return {
          sku: p.sku,
          product: p.product,
          units: sum(
            a.filter((o) => o.status === "Delivered"),
            "qty",
          ),
          store,
          acquisition,
          contribution: store - acquisition,
          margin: store ? (store - acquisition) / store : null,
        };
      });
  if (type === "audit")
    rows = events.filter(
      (o) => (!f.start || o.date >= f.start) && (!f.end || o.date <= f.end),
    );
  if (type === "confirmation")
    rows = r
      .filter((o) =>
        ["Awaiting confirmation", "Confirmed", "Cancelled"].includes(o.status),
      )
      .map((o) => ({
        ...o,
        phone: "07X XXX " + o.id.slice(-4),
        calls: o.status === "Awaiting confirmation" ? 1 : 2,
        lastcall:
          o.status === "Awaiting confirmation"
            ? "30/11/2026 10:00"
            : "28/11/2026 10:00",
        followup:
          o.status === "Awaiting confirmation" ? "30/11/2026 15:00" : "",
        note: o.reason === "-" ? "Address confirmed" : o.reason,
      }));
  if (type === "customers")
    rows = g("customer").map(([customer, a]) => ({
      customer,
      city: a[0].city,
      orders: a.length,
      delivered: a.filter((o) => o.status === "Delivered").length,
      exceptions: a.filter((o) =>
        ["Returned", "Failed delivery", "Cancelled"].includes(o.status),
      ).length,
      spend: sum(
        a.filter((o) => o.status === "Delivered"),
        "product_net",
      ),
      date: a
        .map((o) => o.placed)
        .sort()
        .at(-1),
    }));
  if (type === "orders")
    rows = r.map((o) => ({
      ...o,
      date: o.placed,
      delivery: o.delivery === "-" ? "" : o.delivery,
      tracking: track(o),
    }));
  if (type === "sales")
    rows = source.products
      .filter((p) => !f.product || p.sku === f.product)
      .map((p) => {
        const a = r.filter((o) => o.sku === p.sku),
          b = a.filter((o) => ["Delivered", "Returned"].includes(o.status)),
          gross = b.reduce((s, o) => s + o.unit_sell * o.qty, 0),
          discount = sum(b, "discount"),
          refund = sum(
            b.filter((o) => o.status === "Returned"),
            "product_net",
          ),
          net = gross - discount - refund,
          store = sum(a, "store_charge");
        return {
          sku: p.sku,
          product: p.product,
          orders: a.length,
          units: sum(
            a.filter((o) => o.status === "Delivered"),
            "qty",
          ),
          returns: sum(
            a.filter((o) => o.status === "Returned"),
            "qty",
          ),
          gross,
          discount,
          refund,
          net,
          store,
          margin: net - store,
        };
      })
      .filter((o) => o.orders > 0);
  if (type === "financial")
    rows = r
      .filter((o) =>
        ["Delivered", "Returned", "Failed delivery"].includes(o.status),
      )
      .map((o) => ({ ...o, refund: o.refunded, store: o.store_charge }));
  if (type === "settlement")
    rows = g("shop").map(([shop, a]) => ({ shop, opening: 0, ...bal(a) }));
  if (type === "payout")
    rows = r
      .filter((o) => o.payout !== "-")
      .map((o) => ({
        batch: o.payout,
        shop: o.shop,
        date: "2026-11-25",
        id: o.id,
        released: o.earning,
        deductions: 0,
        paid: o.earning,
        reference:
          "BANK-" +
          { "Urban Deals": "UD", "Home Picks": "HP", "Trend Cart": "TC" }[
            o.shop
          ] +
          "-1125",
        status: "Paid",
      }));
  if (type === "returns")
    rows = r
      .filter((o) =>
        ["Returned", "Failed delivery", "Cancelled"].includes(o.status),
      )
      .map((o) => ({
        ...o,
        refund: o.refunded,
        reversed: o.status === "Returned" ? o.unit_base * o.qty : 0,
        stock:
          o.status === "Returned"
            ? "Inspected and restocked"
            : o.status === "Failed delivery"
              ? "Return in transit"
              : "No dispatch",
      }));
  if (f.search) {
    const q = f.search.toLowerCase();
    const keys = schemas[type].map((c) => c.key);
    rows = rows.filter((o) =>
      keys.some((k) =>
        String(o[k] ?? "")
          .toLowerCase()
          .includes(q),
      ),
    );
  }
  return rows;
}
const rules = {
  overview:
    "Net customer cash is collected money less refunds. It is not main-store profit. Open-order estimates are excluded from realized earnings.",
  performance:
    "Confirmation rate = confirmed / received orders. Delivery success = delivered / completed outcomes (delivered + returned + failed). All sample cancellations occurred before confirmation.",
  inventory:
    "Snapshot at 30 November. On hand = opening + receipts - sent out + restocked. Available = on hand - reserved. Failed-delivery goods remain in transit.",
  dispatch:
    "Only confirmed, processing, dispatched and failed-delivery orders are shown. Tracking starts after courier handover.",
  courier:
    "Net bank deposits = gross remitted - fee offsets. Customer refunds are paid separately. Expected dispatched COD has not been collected.",
  profit:
    "Contribution = retained store charges - acquisition cost. Delivery passes through at actual cost. Overhead and taxes are excluded.",
  audit:
    "Selected events only. Return and failure deductions already appear in earnings; do not deduct them twice.",
  confirmation:
    "Follow-up times use Asia/Colombo. The 30 November 15:00 appointment remains overdue at the sample snapshot. Contacts are fictional and masked.",
  customers:
    "Retained spend excludes delivery charges and fully returned orders. Only your own shop customers appear.",
  orders:
    "Fulfillment, customer collection, courier remittance and payout are separate states. Expand a row to inspect its product and money details.",
  sales:
    "Net product sales = gross product sales - discounts - product refunds. Product margin excludes delivery and return/failure logistics.",
  financial:
    "Final earnings = collected - refunded - store product charge - logistics. Store charges reverse on full returns. Negative earnings are delivery losses.",
  settlement:
    "Available = opening + released credits + signed return/failure debits - completed payouts. Held, awaiting-remittance and estimated earnings are separate.",
  payout:
    "These payouts settled the first delivered order for each shop. Later return/failure deductions remain in closing balances.",
  returns:
    "Sample policy: dropshippers bear outbound and return delivery fees. Full returns refund all customer money and reverse store product charges.",
};
const kpiDefs = {
  overview: [
    ["Orders", "orders", "sum", "number"],
    ["Net Customer Cash", "netcash", "sum", "money"],
    ["Realized Earnings", "earning", "sum", "money"],
    ["Units Ordered", "units", "sum", "number"],
  ],
  performance: [
    ["Dropshippers", "", "count", "number"],
    ["Total Orders", "orders", "sum", "number"],
    ["Delivered Orders", "delivered", "sum", "number"],
    ["Realized Earnings", "earning", "sum", "money"],
  ],
  inventory: [
    ["Products", "", "count", "number"],
    ["Available Units", "available", "sum", "number"],
    ["Reserved Units", "reserved", "sum", "number"],
    ["Low Stock Items", "flag", "low", "number"],
  ],
  dispatch: [
    ["Orders in Queue", "", "count", "number"],
    ["Total Units", "qty", "sum", "number"],
    ["With Courier", "status", "dispatched", "number"],
    ["Failed Deliveries", "status", "failed", "number"],
  ],
  courier: [
    ["Customer COD", "collected", "sum", "money"],
    ["Gross Remitted", "remitted", "sum", "money"],
    ["Net Bank Deposits", "deposit", "sum", "money"],
    ["Awaiting Remittance", "outstanding", "sum", "money"],
  ],
  profit: [
    ["Store Product Charges", "store", "sum", "money"],
    ["Acquisition Cost", "acquisition", "sum", "money"],
    ["Product Contribution", "contribution", "sum", "money"],
    ["Units Retained", "units", "sum", "number"],
  ],
  audit: [
    ["Audit Events", "", "count", "number"],
    ["Return Adjustments", "action", "returnevents", "number"],
    ["Holds Applied", "action", "holds", "number"],
    ["Payout Events", "action", "payevents", "number"],
  ],
  confirmation: [
    ["Orders to Review", "", "count", "number"],
    ["Awaiting Confirmation", "status", "pending", "number"],
    ["Call Attempts", "calls", "sum", "number"],
    ["Confirmed", "status", "confirmed", "number"],
  ],
  customers: [
    ["Customers", "", "count", "number"],
    ["Orders", "orders", "sum", "number"],
    ["Delivered Orders", "delivered", "sum", "number"],
    ["Retained Product Spend", "spend", "sum", "money"],
  ],
  orders: [
    ["Total Orders", "", "count", "number"],
    ["Total Units", "qty", "sum", "number"],
    ["Awaiting Confirmation", "status", "pending", "number"],
    ["Delivered", "status", "delivered", "number"],
  ],
  sales: [
    ["Gross Product Sales", "gross", "sum", "money"],
    ["Units Retained", "units", "sum", "number"],
    ["Net Product Sales", "net", "sum", "money"],
    ["Product Margin", "margin", "sum", "money"],
  ],
  financial: [
    ["Customer Collected", "collected", "sum", "money"],
    ["Customer Refunds", "refund", "sum", "money"],
    ["Logistics Cost", "logistics", "sum", "money"],
    ["Final Earnings", "earning", "sum", "money"],
  ],
  settlement: [
    ["Available for Payout", "available", "sum", "money"],
    ["Already Paid", "paid", "sum", "money"],
    ["On Hold", "held", "sum", "money"],
    ["Awaiting Remittance", "awaiting", "sum", "money"],
  ],
  payout: [
    ["Payout Batches", "", "count", "number"],
    ["Released Credits", "released", "sum", "money"],
    ["Batch Deductions", "deductions", "sum", "money"],
    ["Transferred", "paid", "sum", "money"],
  ],
  returns: [
    ["Exception Orders", "", "count", "number"],
    ["Customer Refunds", "refund", "sum", "money"],
    ["Logistics Charged", "logistics", "sum", "money"],
    ["Earnings Impact", "earning", "sum", "money"],
  ],
};
function kpis(type, rows) {
  return kpiDefs[type].map(([label, key, op, format]) => {
    let value = 0;
    if (op === "sum") value = sum(rows, key);
    else if (op === "count") value = rows.length;
    else {
      const match = {
        low: "LOW",
        dispatched: "Dispatched",
        failed: "Failed delivery",
        returnevents: "Return and refund",
        holds: "Hold applied",
        payevents: "Payout approved",
        pending: "Awaiting confirmation",
        confirmed: "Confirmed",
        delivered: "Delivered",
      }[op];
      value = rows.filter((r) => r[key] === match).length;
    }
    return { label, value, format };
  });
}
export { buildRows, kpis, bal, filterOrders, rules };
