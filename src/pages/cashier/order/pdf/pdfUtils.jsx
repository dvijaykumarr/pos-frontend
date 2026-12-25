import { pdf } from "@react-pdf/renderer";

import { OrderPDF } from "./OrderPDF";
import { formatDate, getPaymentModeLabel } from "../data";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatCurrency = (num) =>
  `₹${Number(num || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const handlePrintOrderInvoice = (order, options = {}) => {
  const { branch, store, toast } = options;
  if (!order) return;

  const branchInfo = order.branch || branch || {};
  const businessName =
    store?.brand || branchInfo.name || "POS Retail Store";
  const branchSubtitle =
    store?.brand && branchInfo.name && store.brand !== branchInfo.name
      ? branchInfo.name
      : "";
  const address = branchInfo.address || store?.contact?.address || "";
  const phone = branchInfo.phone || store?.contact?.phone || "";
  const email = branchInfo.email || store?.contact?.email || "";

  const items = Array.isArray(order.items) ? order.items : [];
  const computedSubtotal = items.reduce((sum, item) => {
    const line =
      item.price != null
        ? Number(item.price)
        : Number(item.product?.sellingPrice ?? 0) * Number(item.quantity || 0);
    return sum + line;
  }, 0);
  const itemsSubtotal = Number(order.subtotal ?? computedSubtotal);
  const discountAmount = Number(order.discountAmount ?? 0);
  const taxRate = Number(order.taxRate ?? 18);
  const taxAmount = Number(order.taxAmount ?? 0);
  const hasExplicitBreakdown =
    order.subtotal != null || order.taxAmount != null || order.discountAmount != null;
  const grandTotal = Number(order.totalAmount ?? itemsSubtotal);
  const adjustment = grandTotal - itemsSubtotal;

  const itemRowsHtml = items
    .map((item, idx) => {
      const name = item.productName || item.product?.name || "Product";
      const sku = item.product?.sku ? `SKU: ${item.product.sku}` : "";
      const qty = Number(item.quantity || 0);
      const unitPrice = Number(
        item.product?.sellingPrice ?? (qty > 0 ? Number(item.price || 0) / qty : 0)
      );
      const lineTotal = unitPrice * qty;
      return `
        <tr>
          <td class="num">${idx + 1}</td>
          <td>
            <div class="item-name">${escapeHtml(name)}</div>
            ${sku ? `<div class="item-sku">${escapeHtml(sku)}</div>` : ""}
          </td>
          <td class="center">${qty}</td>
          <td class="num">${formatCurrency(unitPrice)}</td>
          <td class="num strong">${formatCurrency(lineTotal)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice #${escapeHtml(order.id)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial, Helvetica, sans-serif;
      color: #111827;
      margin: 0;
      padding: 24px;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .invoice { max-width: 780px; margin: 0 auto; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #064e3b;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .brand-name {
      font-size: 24px;
      font-weight: 700;
      color: #064e3b;
      margin: 0 0 4px 0;
    }
    .brand-sub { font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 4px; }
    .muted { font-size: 12px; color: #4b5563; line-height: 1.45; }
    .invoice-meta { text-align: right; }
    .invoice-title {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #111827;
      margin: 0 0 6px 0;
    }
    .status-pill {
      display: inline-block;
      margin-top: 6px;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      background: #d1fae5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 22px;
    }
    .box {
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px 14px;
      background: #f9fafb;
    }
    .box-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #6b7280;
      margin: 0 0 8px 0;
    }
    .row { display: flex; justify-content: space-between; gap: 12px; font-size: 12.5px; margin-bottom: 4px; }
    .row:last-child { margin-bottom: 0; }
    .row span:first-child { color: #6b7280; }
    .row span:last-child { font-weight: 500; text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th {
      background: #064e3b;
      color: #ffffff;
      font-size: 12px;
      font-weight: 600;
      text-align: left;
      padding: 9px 10px;
    }
    th.center, td.center { text-align: center; }
    th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; }
    td {
      border-bottom: 1px solid #e5e7eb;
      padding: 9px 10px;
      font-size: 12.5px;
      vertical-align: top;
    }
    tbody tr:nth-child(even) { background: #f9fafb; }
    .item-name { font-weight: 600; color: #111827; }
    .item-sku { font-size: 11px; color: #6b7280; margin-top: 2px; }
    .strong { font-weight: 600; }
    .totals-wrap { display: flex; justify-content: flex-end; margin-bottom: 28px; }
    .totals {
      width: 290px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px 14px;
      background: #f9fafb;
    }
    .total-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
    .total-row.grand {
      border-top: 2px solid #064e3b;
      margin-top: 8px;
      padding-top: 8px;
      margin-bottom: 0;
      font-size: 16px;
      font-weight: 700;
      color: #064e3b;
    }
    .footer {
      border-top: 1px dashed #d1d5db;
      padding-top: 14px;
      text-align: center;
      font-size: 11.5px;
      color: #6b7280;
    }
    .footer strong { color: #111827; display: block; margin-bottom: 4px; font-size: 12.5px; }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <h1 class="brand-name">${escapeHtml(businessName)}</h1>
        ${branchSubtitle ? `<div class="brand-sub">${escapeHtml(branchSubtitle)}</div>` : ""}
        <div class="muted">
          ${address ? `${escapeHtml(address)}<br/>` : ""}
          ${phone ? `Phone: ${escapeHtml(phone)}` : ""}${phone && email ? " &bull; " : ""}${email ? `Email: ${escapeHtml(email)}` : ""}
        </div>
      </div>
      <div class="invoice-meta">
        <div class="invoice-title">TAX INVOICE</div>
        <div class="muted">
          <strong>Invoice #:</strong> INV-${escapeHtml(String(order.id).padStart(5, "0"))}<br/>
          <strong>Date:</strong> ${escapeHtml(formatDate(order.createdAt))}
        </div>
        <span class="status-pill">${escapeHtml(order.status || "COMPLETED")}</span>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="box-title">Billed To</div>
        <div class="row"><span>Customer</span><span>${escapeHtml(order.customer?.fullName || "Walk-in Customer")}</span></div>
        <div class="row"><span>Phone</span><span>${escapeHtml(order.customer?.phone || "N/A")}</span></div>
        <div class="row"><span>Email</span><span>${escapeHtml(order.customer?.email || "N/A")}</span></div>
      </div>
      <div class="box">
        <div class="box-title">Transaction Details</div>
        <div class="row"><span>Payment Method</span><span>${escapeHtml(getPaymentModeLabel(order.paymentType))}</span></div>
        <div class="row"><span>Cashier</span><span>${escapeHtml(order.cashier?.fullName || "POS Cashier")}</span></div>
        <div class="row"><span>Branch</span><span>${escapeHtml(branchInfo.name || "Main Branch")}</span></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="num" style="width:36px;">#</th>
          <th>Item Description</th>
          <th class="center" style="width:68px;">Qty</th>
          <th class="num" style="width:110px;">Unit Price</th>
          <th class="num" style="width:120px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    <div class="totals-wrap">
      <div class="totals">
        <div class="total-row">
          <span>Subtotal</span>
          <span>${formatCurrency(itemsSubtotal)}</span>
        </div>
        ${
          hasExplicitBreakdown
            ? `${
                discountAmount > 0
                  ? `<div class="total-row">
                       <span>Discount${
                         order.discountType === "PERCENTAGE" && order.discountValue
                           ? ` (${escapeHtml(order.discountValue)}%)`
                           : ""
                       }</span>
                       <span>-${formatCurrency(discountAmount)}</span>
                     </div>`
                  : ""
              }
              <div class="total-row">
                <span>Tax (${escapeHtml(taxRate)}% GST)</span>
                <span>${formatCurrency(taxAmount)}</span>
              </div>`
            : Math.abs(adjustment) > 0.01
            ? `<div class="total-row">
                 <span>Tax &amp; Discount Adjustment</span>
                 <span>${adjustment >= 0 ? "+" : "-"}${formatCurrency(Math.abs(adjustment))}</span>
               </div>`
            : ""
        }
        <div class="total-row grand">
          <span>Grand Total</span>
          <span>${formatCurrency(grandTotal)}</span>
        </div>
        ${
          order.note
            ? `<div class="muted" style="margin-top:8px; padding-top:8px; border-top:1px dashed #d1d5db;">
                 <strong>Note:</strong> ${escapeHtml(order.note)}
               </div>`
            : ""
        }
      </div>
    </div>

    <div class="footer">
      <strong>Thank you for shopping with ${escapeHtml(businessName)}!</strong>
      This is a computer-generated invoice. Goods once sold can be returned per store policy with the original invoice.
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    if (toast) {
      toast({
        title: "Print Failed",
        description: "Unable to initialize print preview.",
        variant: "destructive",
      });
    }
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 500);
  };

  iframe.contentWindow.focus();
  setTimeout(() => {
    iframe.contentWindow.print();
    cleanup();
  }, 150);
};

export const handlePrintReturnReceipt = (order, refund, options = {}) => {
  const { branch, store, toast } = options;
  if (!order) return;

  const branchInfo = order.branch || branch || {};
  const businessName =
    store?.brand || branchInfo.name || "POS Retail Store";
  const branchSubtitle =
    store?.brand && branchInfo.name && store.brand !== branchInfo.name
      ? branchInfo.name
      : "";
  const address = branchInfo.address || store?.contact?.address || "";
  const phone = branchInfo.phone || store?.contact?.phone || "";

  const items = Array.isArray(order.items) ? order.items : [];
  const refundId = refund?.id ? `RTN-${String(refund.id).padStart(5, "0")}` : `RTN-${order.id}`;
  const refundAmount = Number(refund?.amount ?? order.totalAmount ?? 0);
  const refundMethod = getPaymentModeLabel(refund?.paymentType || order.paymentType);
  const refundReason = refund?.reason || "Customer Return";

  const rowsHtml = items
    .map((item, idx) => {
      const name = item.productName || item.product?.name || "Item";
      const qty = Number(item.returnQuantity ?? item.quantity ?? 0);
      const unitPrice = Number(
        item.product?.sellingPrice ?? (qty > 0 ? Number(item.price || 0) / qty : 0)
      );
      const lineTotal = unitPrice * qty;
      return `
        <tr>
          <td class="num">${idx + 1}</td>
          <td>${escapeHtml(name)}</td>
          <td class="center">${qty}</td>
          <td class="num">${formatCurrency(unitPrice)}</td>
          <td class="num strong">${formatCurrency(lineTotal)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Return Receipt ${escapeHtml(refundId)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial, Helvetica, sans-serif;
      color: #111827;
      margin: 0;
      padding: 24px;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt { max-width: 720px; margin: 0 auto; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #991b1b;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    .brand { font-size: 22px; font-weight: 700; color: #064e3b; margin: 0 0 4px 0; }
    .sub { font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 4px; }
    .muted { font-size: 12px; color: #4b5563; line-height: 1.45; }
    .meta { text-align: right; }
    .title { font-size: 19px; font-weight: 700; letter-spacing: 0.06em; color: #991b1b; margin: 0 0 6px 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 18px; }
    .box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 14px; background: #f9fafb; }
    .box-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #6b7280; margin-bottom: 8px; }
    .row { display: flex; justify-content: space-between; gap: 10px; font-size: 12.5px; margin-bottom: 4px; }
    .row span:first-child { color: #6b7280; }
    .row span:last-child { font-weight: 500; text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
    th { background: #111827; color: #ffffff; font-size: 12px; text-align: left; padding: 8px 10px; }
    th.center, td.center { text-align: center; }
    th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; }
    td { border-bottom: 1px solid #e5e7eb; padding: 8px 10px; font-size: 12.5px; }
    .strong { font-weight: 600; }
    .summary { margin-left: auto; width: 300px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 14px; background: #f9fafb; margin-bottom: 24px; }
    .summary-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; gap: 10px; }
    .summary-row.total { border-top: 2px solid #991b1b; padding-top: 8px; margin-top: 8px; margin-bottom: 0; font-size: 16px; font-weight: 700; color: #991b1b; }
    .footer { border-top: 1px dashed #d1d5db; padding-top: 12px; text-align: center; font-size: 11.5px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div>
        <h1 class="brand">${escapeHtml(businessName)}</h1>
        ${branchSubtitle ? `<div class="sub">${escapeHtml(branchSubtitle)}</div>` : ""}
        <div class="muted">
          ${address ? `${escapeHtml(address)}<br/>` : ""}
          ${phone ? `Phone: ${escapeHtml(phone)}` : ""}
        </div>
      </div>
      <div class="meta">
        <div class="title">RETURN RECEIPT</div>
        <div class="muted">
          <strong>Return #:</strong> ${escapeHtml(refundId)}<br/>
          <strong>Original Order #:</strong> ${escapeHtml(order.id)}<br/>
          <strong>Date:</strong> ${escapeHtml(formatDate(refund?.createdAt || new Date()))}
        </div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="box-title">Customer</div>
        <div class="row"><span>Name</span><span>${escapeHtml(order.customer?.fullName || "Walk-in Customer")}</span></div>
        <div class="row"><span>Phone</span><span>${escapeHtml(order.customer?.phone || "N/A")}</span></div>
      </div>
      <div class="box">
        <div class="box-title">Refund Details</div>
        <div class="row"><span>Refund Method</span><span>${escapeHtml(refundMethod)}</span></div>
        <div class="row"><span>Reason</span><span>${escapeHtml(refundReason)}</span></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="num" style="width:36px;">#</th>
          <th>Returned Item</th>
          <th class="center" style="width:68px;">Qty</th>
          <th class="num" style="width:110px;">Unit Price</th>
          <th class="num" style="width:120px;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="summary">
      <div class="summary-row"><span>Refund Method</span><span>${escapeHtml(refundMethod)}</span></div>
      <div class="summary-row total"><span>Total Refunded</span><span>${formatCurrency(refundAmount)}</span></div>
    </div>

    <div class="footer">
      Thank you for shopping with ${escapeHtml(businessName)}. Please retain this return receipt for your records.
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    if (toast) {
      toast({
        title: "Print Failed",
        description: "Unable to initialize print preview.",
        variant: "destructive",
      });
    }
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  iframe.contentWindow.focus();
  setTimeout(() => {
    iframe.contentWindow.print();
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 500);
  }, 150);
};

export const handleDownloadOrderPDF = async (order, toast) => {
  try {
    if (toast) {
      toast({
        title: "Generating PDF",
        description: "Please wait while we generate your PDF...",
      });
    }

    const pdfDoc = pdf(<OrderPDF order={order} />);
    const blob = await pdfDoc.toBlob();

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `order-${order.id}-${formatDate(order.createdAt).replace(
      /\//g,
      "-"
    )}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (toast) {
      toast({
        title: "PDF Downloaded",
        description: `Order ${order.id} has been downloaded as PDF`,
      });
    }
  } catch (error) {
    console.error("Error generating PDF:", error);
    if (toast) {
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  }
};
