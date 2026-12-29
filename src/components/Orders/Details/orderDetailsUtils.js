const BASE_URL = import.meta.env.VITE_BASE_URL;

export function formatOrderAmount(amount) {
  const num = Number(amount) || 0;
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatOrderMoney(amount, currency = "LKR") {
  return `${currency} ${formatOrderAmount(amount)}`;
}

export function formatOrderDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  }).format(date).replace(/\b(am|pm)\b/gi, (part) => part.toUpperCase());
}

export function formatPaymentMethod(method) {
  if (!method) return "N/A";
  return String(method)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function mapOrderViewResponse(data) {
  if (!data) return null;

  const orderProducts = Array.isArray(data.orderProducts) ? data.orderProducts : [];
  const currency =
    data.currency || orderProducts?.[0]?.product?.shop?.display_currency || "LKR";

  const overviewData = {
    currency,
    id: data.order_id,
    date: data.created_datetime ? new Date(data.created_datetime).toLocaleDateString() : "N/A",
    time: data.created_datetime ? new Date(data.created_datetime).toLocaleTimeString() : "",
    status: data.status,
    statusHistory: Array.isArray(data.status_history) ? data.status_history : [],
    paymentMethod: data.payment_method || "Standard",
    paymentStatus: data.payment_status,
    shippingMethod: data.shipping_method,
    trackingId: data.tracking_id,
    deliveryProvider: data.delivery_provider,
    waybill: data.waybill_number,
    items: orderProducts.map((product) => ({
      name: product.product?.name || "Product",
      quantity: Number(product.qty || 0),
      variation: product.productAttributeCombination?.variation || "N/A",
      price: Number(product.purchase_price || 0),
      tax: Number(product.tax_amount || 0),
      discount: Number(product.discount_amount || 0),
      image: `${BASE_URL}/media/${product.productAttributeCombination?.image || product.product?.thumbnail}?type=brand`,
    })),
  };

  const customerFullName =
    data.user?.name ||
    [data.user?.f_name, data.user?.l_name].filter(Boolean).join(" ") ||
    (data.user?.is_guest ? "Guest Customer" : "Customer");

  const customerData = {
    name: customerFullName,
    phone: data.user?.phone || "N/A",
    email: data.user?.email || "N/A",
    ordersCount: data.user_orders_count ?? 1,
    image: data.user?.image ? `${BASE_URL}/media/${data.user.image}?type=profile` : null,
    userType: data.user?.user_type || (data.user?.is_guest ? "GUEST" : "CUSTOMER"),
    isGuest: Boolean(data.user?.is_guest || data.checkout_type === "GUEST"),
    checkoutType: data.checkout_type,
    userId: data.user?.id,
  };

  const slipFileName = data.payment_slip || data.payment_image || null;
  const slipUrl = slipFileName
    ? `${BASE_URL}/media/${encodeURIComponent(slipFileName)}?type=payment`
    : null;

  const paymentSlipData = {
    slipFileName,
    slipUrl,
    paymentMethod: data.payment_method,
    paymentStatus: data.payment_status,
    transactionReference: data.transaction_reference,
    paymentNotes: data.payment_notes,
  };

  let itemPriceTotal = 0;
  let itemDiscountTotal = 0;
  let taxTotal = 0;
  let shippingFeeTot = 0;
  const shippingMethod = data.shipping_method;

  orderProducts.forEach((product) => {
    const qty = Number(product.qty || 0);
    const itemPrice = Number(product.purchase_price || 0) * qty;
    const itemDiscount = Number(product.discount_amount || 0) * qty;
    const itemTax = Number(product.tax_amount || 0) * qty;
    const shippingFee =
      shippingMethod === "PICK_UP"
        ? 0
        : product.is_shipping_multiply_qty
        ? Number(product.shipping_cost || 0) * qty
        : Number(product.shipping_cost || 0);

    itemPriceTotal += itemPrice;
    itemDiscountTotal += itemDiscount;
    taxTotal += itemTax;
    shippingFeeTot += shippingFee;
  });

  const subTotal = itemPriceTotal - itemDiscountTotal;
  const couponDiscount = Number(data.offer_discount_amount || 0);
  const deliveryFee = shippingFeeTot;
  const processingFees = orderProducts.reduce(
    (sum, item) => sum + Number(item.processing_fee || 0),
    0
  );
  const total = Number(data.total || 0);

  const invoiceData = {
    currency,
    items: [
      { label: "Total item price", value: itemPriceTotal },
      { label: "Total discount", value: itemDiscountTotal },
      { label: "Sub total", value: subTotal },
      { label: "Coupon discount", value: couponDiscount },
      { label: "Vat/Tax", value: taxTotal },
      { label: "Delivery fee", value: deliveryFee },
      { label: "Processing fees", value: processingFees },
    ],
    total,
  };

  const addressDataShipping = data.shippingAddress
    ? {
        name: data.shippingAddress.contact_name,
        contact: data.shippingAddress.contact_phone,
        country: data.shippingAddress.country,
        city: data.shippingAddress.city,
        zipCode: data.shippingAddress.zip_code,
        fullAddress: data.shippingAddress.address,
      }
    : null;

  const addressDataBilling = data.billingAddress
    ? {
        name: data.billingAddress.contact_name,
        contact: data.billingAddress.contact_phone,
        country: data.billingAddress.country,
        city: data.billingAddress.city,
        zipCode: data.billingAddress.zip_code,
        fullAddress: data.billingAddress.address,
      }
    : null;

  const firstShop = orderProducts?.[0]?.product?.shop;
  const shopData = firstShop
    ? {
        name: firstShop.name,
        ordersServed: firstShop.vendor?.order_count || 0,
        logo: firstShop.image ? `${BASE_URL}/media/${firstShop.image}?type=profile` : null,
      }
    : null;

  const pickupAddress =
    shippingMethod === "PICK_UP" && firstShop
      ? {
          shopName: firstShop.name,
          contact: firstShop.contact,
          city: firstShop.city,
          district: firstShop.district,
          fullAddress: [
            firstShop.address_line1,
            firstShop.address_line2,
            firstShop.city,
            firstShop.district,
            firstShop.zip_code,
          ]
            .filter(Boolean)
            .join(", "),
        }
      : null;

  return {
    overviewData,
    customerData,
    paymentSlipData,
    invoiceData,
    addressDataShipping,
    addressDataBilling,
    shopData,
    pickupAddress,
    shippingMethod,
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function printOrderReceipt(orderData, invoiceData) {
  if (!orderData || !invoiceData) return false;
  const currency = orderData.currency || "LKR";
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const productRows = (orderData.items || [])
    .map(
      (item, index) => `
      <tr>
        <td style="text-align: center;">${index + 1}</td>
        <td style="text-align: left;">${escapeHtml(item.name)}</td>
        <td style="text-align: center;">${item.quantity}</td>
        <td style="text-align: center;">${escapeHtml(
          item?.variation === "N/A" ? "-" : item?.variation || "-"
        )}</td>
        <td style="text-align: center;">${escapeHtml(currency)} ${item.price.toLocaleString(
        undefined,
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      )}</td>
        <td style="text-align: center;">${escapeHtml(currency)} ${item.discount.toLocaleString(
        undefined,
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      )}</td>
        <td style="text-align: center;">${escapeHtml(currency)} ${item.tax.toLocaleString(
        undefined,
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      )}</td>
        <td style="text-align: center;">${escapeHtml(currency)} ${(
        item.price +
        item.tax -
        item.discount
      ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>
    `
    )
    .join("");

  const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order Receipt - ${escapeHtml(orderData?.id)}</title>
        <meta charset="UTF-8">
        <style>
          @media print {
            body {
              margin: 0;
              font-family: Arial, sans-serif;
              font-size: 12px;
              line-height: 1.4;
            }
            .receipt-container {
              border: none;
              box-shadow: none;
              padding: 20px;
              max-width: none;
            }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #fff;
            color: #333;
          }
          .receipt-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border: 1px solid #ddd;
          }
          .receipt-header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .receipt-header h1 {
            margin: 0;
            color: #333;
            font-size: 28px;
          }
          .receipt-header p {
            margin: 5px 0;
            color: #666;
          }
          .order-info {
            margin-bottom: 30px;
          }
          .order-info h3 {
            margin-bottom: 10px;
            color: #333;
            border-bottom: 1px solid #eee;
            padding-bottom: 5px;
          }
          .order-info p {
            margin: 5px 0;
            line-height: 1.4;
          }
          .products-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .products-table th {
            background-color: #f8f9fa;
            padding: 12px 8px;
            text-align: left;
            border-bottom: 2px solid #dee2e6;
            font-weight: bold;
          }
          .products-table td {
            padding: 8px;
            border-bottom: 1px solid #eee;
          }
          .total-section {
            border-top: 2px solid #333;
            padding-top: 20px;
            text-align: right;
          }
          .total-section table {
            width: 300px;
            margin-left: auto;
          }
          .total-section td {
            padding: 5px 0;
          }
          .total-section .final-total {
            font-weight: bold;
            font-size: 18px;
            border-top: 1px solid #333;
            padding-top: 10px;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #666;
          }
          .print-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
          }
          .print-controls button {
            margin: 0 5px;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
          }
          .btn-primary {
            background-color: #1976d2;
            color: white;
          }
          .btn-secondary {
            background-color: #666;
            color: white;
          }
          .btn-primary:hover {
            background-color: #1565c0;
          }
          .btn-secondary:hover {
            background-color: #555;
          }
        </style>
      </head>
      <body>
        <div class="print-controls no-print">
          <button class="btn-primary" onclick="window.print()">Save as PDF</button>
          <button class="btn-secondary" onclick="window.close()">Close</button>
        </div>

        <div class="receipt-container">
          <div class="receipt-header">
            <h1>ORDER RECEIPT</h1>
            <p>Date: ${escapeHtml(currentDate)}</p>
          </div>

          <div class="order-info">
            <h3>Order Information</h3>
            <p><strong>Order Number:</strong> ${escapeHtml(orderData?.id)}</p>
            <p><strong>Order Date:</strong> ${escapeHtml(orderData?.date)} ${escapeHtml(
    orderData?.time
  )}</p>
            <p><strong>Payment Method:</strong> ${escapeHtml(
              orderData?.paymentMethod || "N/A"
            )}</p>
            <p><strong>Payment Status:</strong> ${escapeHtml(
              orderData?.paymentStatus || "N/A"
            )}</p>
          </div>

          <h3>Order Items Details</h3>
          <table class="products-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Name</th>
                <th style="text-align: center;">Quantity</th>
                <th style="text-align: center;">Variation</th>
                <th style="text-align: center;">Unit Price</th>
                <th style="text-align: center;">Discount</th>
                <th style="text-align: center;">Tax</th>
                <th style="text-align: center;">Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${productRows}
            </tbody>
          </table>
          <div class="total-section">
            <table>
              <tr>
                <td>Total Item Price :</td>
                <td style="text-align: right;">${escapeHtml(currency)} ${(
    invoiceData.items[0]?.value ?? 0
  ).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Total Discount :</td>
                <td style="text-align: right;">${escapeHtml(currency)} ${(
    invoiceData.items[1]?.value ?? 0
  ).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Sub Total :</td>
                <td style="text-align: right;">${escapeHtml(currency)} ${(
    invoiceData.items[2]?.value ?? 0
  ).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Coupon Discount:</td>
                <td style="text-align: right;">${escapeHtml(currency)} ${(
    invoiceData.items[3]?.value ?? 0
  ).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Vat/Tax:</td>
                <td style="text-align: right;">${escapeHtml(currency)} ${(
    invoiceData.items[4]?.value ?? 0
  ).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Delivery Fee:</td>
                <td style="text-align: right;">${escapeHtml(currency)} ${(
    invoiceData.items[5]?.value ?? 0
  ).toLocaleString()}</td>
              </tr>
              <tr class="final-total">
                <td><strong>Order Total:</strong></td>
                <td style="text-align: right;"><strong>${escapeHtml(currency)} ${(
    invoiceData.total ?? 0
  ).toLocaleString()}</strong></td>
              </tr>
            </table>
          </div>

          <div class="footer">
            <p>This is a computer-generated receipt.</p>
          </div>
        </div>
      </body>
      </html>
    `;

  const printWindow = window.open(
    "",
    "_blank",
    "width=900,height=700,scrollbars=yes,resizable=yes"
  );
  if (!printWindow) return false;
  printWindow.opener = null;
  printWindow.document.write(receiptHTML);
  printWindow.document.close();
  printWindow.focus();
  return true;
}
