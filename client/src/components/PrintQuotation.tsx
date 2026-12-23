import { Quotation } from '../types';

const COMPANY = {
  name: 'Planet Transport Pvt Ltd.',
  regdOffice: 'Tengpora, Byepass Srinagar-190010',
  deliveryAddress: 'Tengpora Bypass, Near New City Hospital',
  phone: '9419428505, 9906661400',
};

const DEFAULT_BANK_INFO = {
  accountName: 'Planet Transport Pvt Ltd.',
  accountNumber: '12345678901',
  ifscCode: 'SBIN0012345',
  branch: 'Tengpora, Srinagar',
};

function numToWords(n: number): string {
  if (!n || n === 0) return 'Zero';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const convert = (num: number): string => {
    if (num < 20) return ones[num];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
    if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + convert(num % 100) : '');
    if (num < 100000) return convert(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + convert(num % 1000) : '');
    if (num < 10000000) return convert(Math.floor(num / 100000)) + ' Lakh' + (num % 100000 ? ' ' + convert(num % 100000) : '');
    return convert(Math.floor(num / 10000000)) + ' Crore' + (num % 10000000 ? ' ' + convert(num % 10000000) : '');
  };
  return convert(Math.round(n));
}

function quotationHTML(q: Quotation, bankInfo: Partial<{ accountName: string; accountNumber: string; ifscCode: string; branch: string }> = DEFAULT_BANK_INFO): string {
  const gstAmount = (q.gst_amount ?? 0);
  const grandTotal = (q.grand_total ?? 0);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Quotation - ${q.quotation_no}</title>
<style>
  @page { size: A4; margin: 6mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 13px; color: #1a1a1a; }
  .qr-page { padding: 8px 0; position: relative; }
  .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 340px; opacity: 0.08; pointer-events: none; z-index: 0; }
  .copy-badge { background: #d97706; color: #fff; padding: 3px 12px; font-size: 10px; font-weight: 600; letter-spacing: 0.5px; border-radius: 0 0 0 4px; margin-right: 10px; flex-shrink: 0; }
  .header-right { display: flex; gap: 12px; align-items: center; }
.header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; padding-bottom: 8px; border-bottom: 2px solid #d97706; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .logo { width: 120px; height: auto; flex-shrink: 0; }
  .header-left h1 { font-size: 24px; color: #d97706; margin: 0; font-weight: 800; letter-spacing: -0.3px; line-height: 1.1; }
  .header-detail { font-size: 12px; color: #666; }
  .header-phones { display: flex; gap: 14px; margin-top: 2px; font-size: 12px; color: #d97706; font-weight: 600; }
  .qr-box { background: #fef2f2; border: 1.5px solid #d97706; border-radius: 6px; padding: 5px 12px; display: flex; flex-direction: column; min-width: 150px; }
  .qr-label { font-size: 10px; text-transform: uppercase; color: #d97706; font-weight: 600; letter-spacing: 0.3px; }
  .qr-value { font-size: 15px; font-weight: 700; color: #1a1a1a; font-family: 'Courier New', monospace; }
  .route-bar { background: #fef2f2; border: 1.5px solid #d97706; border-radius: 4px; padding: 4px 10px; margin-bottom: 8px; font-size: 12px; display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
  .route-bar .sep { color: #d97706; font-weight: bold; margin: 0 4px; }
  .section-title { background: #d97706; color: #fff; padding: 3px 8px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 4px; border-radius: 3px; }
  .party-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
  .party-table td { border: 1.5px solid #e5e7eb; padding: 6px 8px; vertical-align: top; width: 50%; }
  .party-name { font-size: 14px; font-weight: 700; margin-bottom: 3px; color: #1a1a1a; }
  .party-info { font-size: 12px; color: #555; line-height: 1.5; }
  .party-delivery { margin-top: 3px; padding-top: 3px; border-top: 1px dashed #ddd; font-size: 12px; color: #555; }
  .data-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  .data-table td, .data-table th { border: 1.2px solid #e5e7eb; padding: 4px 8px; }
  .data-table th { background: #d97706; color: #fff; font-size: 12px; font-weight: 600; text-align: center; text-transform: uppercase; letter-spacing: 0.3px; padding: 4px; }
  .label-cell { background: #fafafa; font-weight: 600; font-size: 12px; color: #444; width: 22%; }
  .val-cell { font-size: 13px; color: #1a1a1a; }
  .right { text-align: right; font-size: 13px; font-family: 'Courier New', monospace; }
  .total-row td { border-top: 2px solid #d97706; background: #fef2f2; font-weight: 700; }
  .grand-total-row td { border-top: 2px double #d97706; background: #fef2f2; font-size: 15px; font-weight: 800; color: #d97706; }
  .notes { border: 1.2px solid #e5e7eb; border-radius: 4px; padding: 4px 10px; margin-bottom: 6px; font-size: 12px; background: #fafafa; }
  .bank-info { margin-top: 6px; margin-bottom: 6px; }
  .bank-title { font-size: 12px; font-weight: 700; color: #d97706; letter-spacing: 0.3px; margin-bottom: 2px; }
  .bank-row { font-size: 12px; color: #444; line-height: 1.5; }
  .bank-label { font-weight: 600; }
  .bank-val { margin-left: 4px; color: #1a1a1a; }
  .terms { margin-top: 4px; padding: 3px 6px; border: 1px solid #e5e7eb; border-radius: 3px; background: #fafafa; }
  .terms-title { font-size: 9px; font-weight: 700; text-transform: uppercase; color: #d97706; margin-bottom: 2px; letter-spacing: 0.2px; }
  .terms-list { margin: 0; padding-left: 12px; font-size: 8px; color: #555; line-height: 1.4; }
  .signatures { display: flex; justify-content: space-between; margin-top: 14px; gap: 14px; }
  .sig-box { flex: 1; text-align: center; }
  .sig-box span { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.3px; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="qr-page">
<div class="watermark">
<svg viewBox="0 0 468.62 308.07" xmlns="http://www.w3.org/2000/svg">
<path fill="#ef453c" d="M204.18,163.65c21.38,24.62-15.53,62.07-32.17,29.03-14.83-.59-95.46-16.1-64.28-36.02,21.86,5.71,42.78,17.49,65.73,17.49,0-.19-.01-.39-.02-.58-10.93-3.18-81.37-12.81-61.44-28.05-31.28-12.46-79.7-55.6-22.06-70.16-31.1-1.69-110.39,8.25-73.7,53.75,15.36,18.78,38.28,31.83,59.47,43.55,15,4.77,10.99,24.08,18.13,35.66,8.79,22.99,24.43,45.98,44.43,60.52,2.98,4.08,8.62,8.62,13.24,9.9,60.77,44.39,153.5,29.63,200.41-28.35-22.43-3.02-44-7.63-65.81-13.18,80.28,9.01,280.12-7.83,112.46-94.04,67.56,68.06-90.76,54.84-125.67,47.1.05,9.9-50.1.38-61.18,2.07-4.85-6.15,7.38-25.8-7.54-28.69ZM384.85,123.81C357.69-25.47,140.95-41.62,93.69,101.82c.61,3.17-5.24,4.51-1.38,7,9.21,5.65,19.63,15.34,29.75,17.09,27.37-16.04,59.22-7.19,87.79.38,2.78-6.71,5.54-13.37,8.4-20.27-32.96-4.77-80.02-8.3-18.3-28.69,29.36-7.78,60.45.39,89.34,7.12,12.32,15.97-24.52,95.41-1.41,90.6,25.89-106.78-8.36-110.72,96.98-51.24ZM140.3,159.38c5.43-20.2,10.72-21.22-12.53-25.83-6.58-2.1-5.93,9.46-8.64,13.48-4.76,10.27,14.8,8.25,21.17,12.36ZM235.79,132.05c6.24-.95,4.53-15.02,7.61-20.62-2.49-3.49-16.04-6.4-18.28-.63-6.74,21.67-12.66,16.33,10.68,21.25ZM195.9,174.31c-5.08,4.63-7.12,12.65-3.31,19.31,11.39,7.55,17.62-24.24,3.31-19.31ZM363.57,169.58c0-.19.01-.37.02-.56-74.01-8.8-74.42,6.46-.02.56ZM310.6,156.75c17.77,1.08,34.62,1.35,51.97,2.72-10.91-.92-48.76-14.53-51.97-2.72ZM362.57,149.68c0-.19.01-.4.15-.6-63.25-20.67-66.13-6.53-.15.6ZM362.37,138.24c.1-.24.21-.47.31-.71-58.85-24-62.7-12.29-.31.71ZM320.79,111.9c10.24,3.66,22.28,9.45,32.54,10.67-5.36-2.2-32.29-20.07-32.54-10.67Z"/>
<path fill="#2c2660" d="M316.71,195.75c56.09,3.79,132.62-1.53,81.87-52.57,167.77,86.27-32.39,103.03-112.46,94.04,21.81,5.54,43.38,10.16,65.81,13.18-46.91,57.98-139.65,72.74-200.41,28.35-4.62-1.27-10.26-5.81-13.24-9.9-20-14.53-35.64-37.53-44.43-60.51-7.13-11.58-3.13-30.9-18.12-35.66-21.19-11.73-44.12-24.77-59.48-43.55-36.66-45.51,42.57-55.41,73.7-53.75-57.67,14.58-9.19,57.7,22.06,70.16-19.92,15.22,50.4,24.85,61.44,28.05,0,.19.01.39.02.58-22.96,0-43.87-11.79-65.73-17.49-31.12,19.93,49.3,35.4,64.28,36.02,16.68,33.06,53.53-4.46,32.18-29.03,14.92,2.92,2.69,22.52,7.53,28.68,10.98-1.64,61.52,7.78,61.19-2.06,8.68,1.93,25.11,4.21,43.8,5.48"/>
</svg>
</div>
<div class="copy-badge" style="background:#d97706;">Customer Copy</div>

<!-- Header -->
<div class="header">
<div class="header-left">
<div class="brand">
<svg class="logo" viewBox="0 0 468.62 308.07" xmlns="http://www.w3.org/2000/svg">
<path fill="#ef453c" d="M204.18,163.65c21.38,24.62-15.53,62.07-32.17,29.03-14.83-.59-95.46-16.1-64.28-36.02,21.86,5.71,42.78,17.49,65.73,17.49,0-.19-.01-.39-.02-.58-10.93-3.18-81.37-12.81-61.44-28.05-31.28-12.46-79.7-55.6-22.06-70.16-31.1-1.69-110.39,8.25-73.7,53.75,15.36,18.78,38.28,31.83,59.47,43.55,15,4.77,10.99,24.08,18.13,35.66,8.79,22.99,24.43,45.98,44.43,60.52,2.98,4.08,8.62,8.62,13.24,9.9,60.77,44.39,153.5,29.63,200.41-28.35-22.43-3.02-44-7.63-65.81-13.18,80.28,9.01,280.12-7.83,112.46-94.04,67.56,68.06-90.76,54.84-125.67,47.1.05,9.9-50.1.38-61.18,2.07-4.85-6.15,7.38-25.8-7.54-28.69ZM384.85,123.81C357.69-25.47,140.95-41.62,93.69,101.82c.61,3.17-5.24,4.51-1.38,7,9.21,5.65,19.63,15.34,29.75,17.09,27.37-16.04,59.22-7.19,87.79.38,2.78-6.71,5.54-13.37,8.4-20.27-32.96-4.77-80.02-8.3-18.3-28.69,29.36-7.78,60.45.39,89.34,7.12,12.32,15.97-24.52,95.41-1.41,90.6,25.89-106.78-8.36-110.72,96.98-51.24ZM140.3,159.38c5.43-20.2,10.72-21.22-12.53-25.83-6.58-2.1-5.93,9.46-8.64,13.48-4.76,10.27,14.8,8.25,21.17,12.36ZM235.79,132.05c6.24-.95,4.53-15.02,7.61-20.62-2.49-3.49-16.04-6.4-18.28-.63-6.74,21.67-12.66,16.33,10.68,21.25ZM195.9,174.31c-5.08,4.63-7.12,12.65-3.31,19.31,11.39,7.55,17.62-24.24,3.31-19.31ZM363.57,169.58c0-.19.01-.37.02-.56-74.01-8.8-74.42,6.46-.02.56ZM310.6,156.75c17.77,1.08,34.62,1.35,51.97,2.72-10.91-.92-48.76-14.53-51.97-2.72ZM362.57,149.68c0-.19.01-.4.15-.6-63.25-20.67-66.13-6.53-.15.6ZM362.37,138.24c.1-.24.21-.47.31-.71-58.85-24-62.7-12.29-.31.71ZM320.79,111.9c10.24,3.66,22.28,9.45,32.54,10.67-5.36-2.2-32.29-20.07-32.54-10.67Z"/>
<path fill="#2c2660" d="M316.71,195.75c56.09,3.79,132.62-1.53,81.87-52.57,167.77,86.27-32.39,103.03-112.46,94.04,21.81,5.54,43.38,10.16,65.81,13.18-46.91,57.98-139.65,72.74-200.41,28.35-4.62-1.27-10.26-5.81-13.24-9.9-20-14.53-35.64-37.53-44.43-60.51-7.13-11.58-3.13-30.9-18.12-35.66-21.19-11.73-44.12-24.77-59.48-43.55-36.66-45.51,42.57-55.41,73.7-53.75-57.67,14.58-9.19,57.7,22.06,70.16-19.92,15.22,50.4,24.85,61.44,28.05,0,.19.01.39.02.58-22.96,0-43.87-11.79-65.73-17.49-31.12,19.93,49.3,35.4,64.28,36.02,16.68,33.06,53.53-4.46,32.18-29.03,14.92,2.92,2.69,22.52,7.53,28.68,10.98-1.64,61.52,7.78,61.19-2.06,8.68,1.93,25.11,4.21,43.8,5.48"/>
</svg>
<div>
<h1>${COMPANY.name}</h1>
<div class="header-detail">${COMPANY.regdOffice}</div>
<div class="header-detail" style="font-weight:700;">GSTIN: 01AAOCP0974B1ZQ</div>
<div class="header-phones"><span>Delhi: 9555251516</span><span>Srinagar: 9906661400</span></div>
</div>
</div>
</div>
<div class="header-right">
<div class="copy-badge" style="background:#d97706;">Customer Copy</div>
<div class="qr-box">
<span class="qr-label">Quotation No</span>
<span class="qr-value">${q.quotation_no}</span>
<span class="qr-label" style="margin-top:4px;">Date</span>
<span class="qr-value">${q.quotation_date ? new Date(q.quotation_date).toLocaleDateString('en-IN') : '-'}</span>
</div>
</div>
</div>

<!-- Route Bar -->
<div class="route-bar">
<span><strong>From:</strong> ${q.from_location || '-'}</span>
<span class="sep">→</span>
<span><strong>To:</strong> ${q.to_location || '-'}</span>
</div>

<!-- Parties -->
<table class="party-table">
<tr>
<td class="party-cell">
<div class="section-title">Customer (Bill To)</div>
<div class="party-name">${q.customer_name || '-'}</div>
<div class="party-info">${q.customer_address || ''}</div>
<div class="party-info">Company: ${q.customer_company || '-'}</div>
<div class="party-info">GST: ${q.customer_gstin || '-'} ${q.customer_phone ? `| ${q.customer_phone}` : ''}</div>
</td>
<td class="party-cell">
<div class="section-title">Quotation Details</div>
<div class="party-info"><strong>Quotation No:</strong> ${q.quotation_no}</div>
<div class="party-info"><strong>Date:</strong> ${q.quotation_date ? new Date(q.quotation_date).toLocaleDateString('en-IN') : '-'}</div>
<div class="party-info"><strong>Valid Until:</strong> ${q.valid_until ? new Date(q.valid_until).toLocaleDateString('en-IN') : '-'}</div>
<div class="party-info"><strong>Status:</strong> ${q.status || 'Draft'}</div>
</td>
</tr>
</table>

<!-- Material -->
<table class="data-table">
<tr><th colspan="4">Material Details</th></tr>
<tr>
<td class="label-cell">Material</td>
<td class="val-cell">${q.material || '-'}</td>
<td class="label-cell">Type of Packing</td>
<td class="val-cell">${q.type_of_packing || '-'}</td>
</tr>
<tr>
<td class="label-cell">No. of Bags</td>
<td class="val-cell">${q.num_bags ?? '-'}</td>
<td class="label-cell">Said to Contain</td>
<td class="val-cell">${q.said_to_contain || '-'}</td>
</tr>
<tr>
<td class="label-cell">Actual Weight</td>
<td class="val-cell">${q.weight_kg ? q.weight_kg + ' kg' : '-'}</td>
<td class="label-cell">Distance</td>
<td class="val-cell">${q.distance_km ? q.distance_km + ' km' : '-'}</td>
</tr>
<tr>
<td class="label-cell">Rate Type</td>
<td class="val-cell">${q.rate_type || 'Fixed'}</td>
<td class="label-cell">Rate Amount</td>
<td class="val-cell">₹ ${(q.rate_amount ?? 0).toLocaleString('en-IN')}</td>
</tr>
</table>

<!-- Pricing -->
<table class="data-table">
<tr><th colspan="2">Pricing Summary</th></tr>
<tr><td class="label-cell">Freight</td><td class="right">₹ ${(q.freight ?? 0).toLocaleString('en-IN')}</td></tr>
<tr><td class="label-cell">Total Amount</td><td class="right">₹ ${(q.total_amount ?? 0).toLocaleString('en-IN')}</td></tr>
<tr><td class="label-cell">GST %</td><td class="right">${(q.gst_percent ?? 0).toLocaleString('en-IN')}%</td></tr>
<tr><td class="label-cell">GST Amount</td><td class="right">₹ ${gstAmount.toLocaleString('en-IN')}</td></tr>
<tr class="grand-total-row"><td class="label-cell">Grand Total</td><td class="right">₹ ${grandTotal.toLocaleString('en-IN')}</td></tr>
<tr><td class="label-cell" style="text-transform:none;">Amount in Words</td><td class="val-cell" style="font-size:9px;font-style:italic;text-transform:capitalize;">Rupees ${numToWords(grandTotal)} Only</td></tr>
</table>

${q.notes ? `<div class="notes"><strong>Notes:</strong> ${q.notes}</div>` : ''}

<!-- Bank Information -->
<div class="bank-info">
<div class="bank-title">BANK INFORMATION</div>
<div class="bank-row"><span class="bank-label">Account Name</span><span class="bank-val">${bankInfo.accountName || DEFAULT_BANK_INFO.accountName}</span></div>
<div class="bank-row"><span class="bank-label">Account Number</span><span class="bank-val">${bankInfo.accountNumber || DEFAULT_BANK_INFO.accountNumber}</span></div>
<div class="bank-row"><span class="bank-label">IFSC Code</span><span class="bank-val">${bankInfo.ifscCode || DEFAULT_BANK_INFO.ifscCode}</span></div>
<div class="bank-row"><span class="bank-label">Branch</span><span class="bank-val">${bankInfo.branch || DEFAULT_BANK_INFO.branch}</span></div>
</div>

<!-- Terms -->
<div class="terms">
<div class="terms-title">Terms &amp; Conditions</div>
<ol class="terms-list">
<li>Quotation valid until ${q.valid_until ? new Date(q.valid_until).toLocaleDateString('en-IN') : 'N/A'}.</li>
<li>Prices are subject to change without prior notice.</li>
<li>All Disputes To Delhi Jurisdiction Only.</li>
</ol>
</div>

<div class="signatures">
<div class="sig-box"><span>Customer Signature</span></div>
<div class="sig-box"><span>Authorised Signatory</span></div>
</div>

</div>
</body></html>`;
}

export function printQuotation(q: Quotation, bankInfo?: Partial<{ accountName: string; accountNumber: string; ifscCode: string; branch: string }>) {
  const win = window.open('', '_blank');
  if (!win) { alert('Please allow popups for printing.'); return; }
  win.document.write(quotationHTML(q, bankInfo));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 500);
}
