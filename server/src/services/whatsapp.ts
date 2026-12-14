import { createHash } from 'crypto';

const WA_API_URL = process.env.WA_API_URL || 'http://localhost:2785';
const WA_API_KEY = process.env.WA_API_KEY || '';
const WA_SESSION_ID = process.env.WA_SESSION_ID || 'erp';

function cleanPhone(phone: string): string {
  // Keep only digits
  const digits = phone.replace(/\D/g, '');
  // If already starts with country code (e.g. 91 for India), use as-is
  // Otherwise assume India (+91)
  if (digits.startsWith('91') && digits.length > 10) return digits;
  if (digits.length === 10) return '91' + digits;
  return digits;
}

function toChatId(phone: string): string {
  return `${cleanPhone(phone)}@c.us`;
}

async function waRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(WA_API_KEY ? { 'Authorization': `Bearer ${WA_API_KEY}` } : {}),
    ...(options.headers as Record<string, string> || {}),
  };
  const res = await fetch(`${WA_API_URL}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    let body = '';
    try { body = await res.text(); } catch {}
    throw new Error(`OpenWA ${res.status}: ${body || res.statusText}`);
  }
  return res.json();
}

/** Check if OpenWA session is connected/ready */
export async function getSessionStatus(sessionId: string = WA_SESSION_ID) {
  try {
    const session = await waRequest<any>(`/api/sessions/${sessionId}`);
    return {
      id: session.id,
      name: session.name,
      status: session.status,
      phone: session.phone,
      connected: session.status === 'ready' || session.status === 'connected',
      qr: session.qrCode || session.qr,
    };
  } catch (err: any) {
    return {
      id: sessionId,
      status: 'unknown',
      connected: false,
      error: err.message,
    };
  }
}

/** List all OpenWA sessions */
export async function listSessions() {
  try {
    return await waRequest<any[]>('/api/sessions');
  } catch (err: any) {
    return [];
  }
}

/** Start a session (returns QR code info) */
export async function startSession(sessionId: string = WA_SESSION_ID) {
  return waRequest<any>(`/api/sessions/${sessionId}/start`, { method: 'POST' });
}

/** Get QR code for pairing */
export async function getQRCode(sessionId: string = WA_SESSION_ID) {
  return waRequest<any>(`/api/sessions/${sessionId}/qr`);
}

/** Send a text message via WhatsApp */
export async function sendText(phone: string, text: string, sessionId: string = WA_SESSION_ID) {
  return waRequest<any>(`/api/sessions/${sessionId}/messages/send-text`, {
    method: 'POST',
    body: JSON.stringify({ chatId: toChatId(phone), text }),
  });
}

/** Send a document (base64 or URL) via WhatsApp */
export async function sendDocument(
  phone: string,
  document: string,
  filename: string,
  caption?: string,
  sessionId: string = WA_SESSION_ID
) {
  return waRequest<any>(`/api/sessions/${sessionId}/messages/send-document`, {
    method: 'POST',
    body: JSON.stringify({
      chatId: toChatId(phone),
      document,
      filename,
      caption: caption || '',
    }),
  });
}

/** Send an invoice via WhatsApp as formatted text */
export async function sendInvoiceWhatsApp(
  phone: string,
  invoice: {
    invoice_no: string;
    customer_name?: string;
    customer_company?: string;
    invoice_date?: string;
    due_date?: string;
    subtotal?: number;
    tax_amount?: number;
    total_amount?: number;
    paid_amount?: number;
    status?: string;
    balance?: number;
    notes?: string;
  },
  sessionId: string = WA_SESSION_ID
) {
  const balance = (invoice.total_amount || 0) - (invoice.paid_amount || 0);
  const lines = [
    `*${invoice.invoice_no}*`,
    `Customer: ${invoice.customer_name || '-'}`,
    invoice.customer_company ? `Company: ${invoice.customer_company}` : '',
    `Date: ${invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString('en-IN') : '-'}`,
    `Due: ${invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('en-IN') : '-'}`,
    '',
    `Subtotal: ₹${(invoice.subtotal || 0).toLocaleString()}`,
    invoice.tax_amount ? `Tax: ₹${invoice.tax_amount.toLocaleString()}` : '',
    `Total: ₹${(invoice.total_amount || 0).toLocaleString()}`,
    `Paid: ₹${(invoice.paid_amount || 0).toLocaleString()}`,
    `Balance: ₹${balance.toLocaleString()}`,
    `Status: ${invoice.status || 'Unpaid'}`,
    '',
    invoice.notes ? `Notes: ${invoice.notes}` : '',
    '',
    'Planet Transport Pvt Ltd.',
  ].filter(Boolean).join('\n');

  return sendText(phone, lines, sessionId);
}

/** Send delivery status via WhatsApp */
export async function sendDeliveryWhatsApp(
  phone: string,
  delivery: {
    delivery_no: string;
    delivery_date?: string;
    delivery_person_name?: string;
    delivery_person_phone?: string;
    bookings?: Array<{
      booking_no: string;
      consignee_name?: string;
      from_location?: string;
      to_location?: string;
      num_bags?: number;
      grand_total?: number;
    }>;
  },
  sessionId: string = WA_SESSION_ID
) {
  const lines = [
    `*Delivery Confirmation*`,
    `Delivery No: ${delivery.delivery_no}`,
    `Date: ${delivery.delivery_date ? new Date(delivery.delivery_date).toLocaleDateString('en-IN') : '-'}`,
    delivery.delivery_person_name ? `Delivery Person: ${delivery.delivery_person_name}` : '',
    delivery.delivery_person_phone ? `Contact: ${delivery.delivery_person_phone}` : '',
    '',
    'LRs:',
    ...(delivery.bookings || []).map((b) => [
      `  • ${b.booking_no}`,
      `    ${b.consignee_name || '-'}`,
      `    ${b.from_location || '-'} → ${b.to_location || '-'}`,
      `    ${b.num_bags ? b.num_bags + ' bags' : ''}`,
      `    ₹${(b.grand_total || 0).toLocaleString()}`,
    ].filter(Boolean).join('\n')),
    '',
    'Planet Transport Pvt Ltd.',
  ].filter(Boolean).join('\n');

  return sendText(phone, lines, sessionId);
}

export { cleanPhone, toChatId };
