import { Router } from 'express';
import db from '../database.js';
import {
  getSessionStatus,
  listSessions,
  startSession,
  getQRCode,
  sendText,
  sendInvoiceWhatsApp,
  sendDeliveryWhatsApp,
} from '../services/whatsapp.js';

export const whatsappRouter = Router();

// WhatsApp session status
whatsappRouter.get('/status', async (_req, res) => {
  const status = await getSessionStatus();
  res.json(status);
});

// List sessions
whatsappRouter.get('/sessions', async (_req, res) => {
  const sessions = await listSessions();
  res.json(sessions);
});

// Start session
whatsappRouter.post('/sessions/start', async (_req, res) => {
  try {
    const result = await startSession();
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get QR code
whatsappRouter.get('/sessions/qr', async (_req, res) => {
  try {
    const result = await getQRCode();
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Send arbitrary text message
whatsappRouter.post('/send-text', async (req, res) => {
  const { phone, text } = req.body;
  if (!phone || !text) {
    return res.status(400).json({ error: 'phone and text are required' });
  }
  try {
    const result = await sendText(phone, text);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Send invoice via WhatsApp
whatsappRouter.post('/send-invoice/:id', async (req, res) => {
  const invoice = db.prepare(`
    SELECT i.*, c.name as customer_name, c.company as customer_company,
           c.address as customer_address, c.phone as customer_phone, c.gstin as customer_gstin
    FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id WHERE i.id = ?
  `).get(req.params.id) as any;
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

  const phone = invoice.customer_phone;
  if (!phone) {
    return res.status(400).json({ error: 'Customer has no phone number' });
  }

  try {
    const result = await sendInvoiceWhatsApp(phone, invoice);
    res.json({ success: true, phone, ...result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Send delivery status via WhatsApp
whatsappRouter.post('/send-delivery/:id', async (req, res) => {
  const delivery = db.prepare(`
    SELECT d.*, dp.name as delivery_person_name, dp.phone as delivery_person_phone
    FROM deliveries d
    LEFT JOIN delivery_persons dp ON d.delivery_person_id = dp.id
    WHERE d.id = ?
  `).get(req.params.id) as any;
  if (!delivery) return res.status(404).json({ error: 'Delivery not found' });

  // Get customer phone from the bookings in this delivery
  const customerPhone = db.prepare(`
    SELECT DISTINCT c.phone as customer_phone
    FROM delivery_items di
    JOIN bookings b ON di.booking_id = b.id
    LEFT JOIN customers c ON b.customer_id = c.id
    WHERE di.delivery_id = ?
    LIMIT 1
  `).get(delivery.id) as any;

  const phone = customerPhone?.customer_phone;
  if (!phone) {
    return res.status(400).json({ error: 'No customer phone found for this delivery' });
  }

  try {
    const result = await sendDeliveryWhatsApp(phone, delivery);
    res.json({ success: true, phone, ...result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
