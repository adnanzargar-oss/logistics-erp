import { Router, Request, Response } from 'express';
import db, { nextQuotationNo } from '../database.js';

export const quotationsRouter = Router();

quotationsRouter.get('/', (_req, res) => {
  const rows = db.prepare(`
    SELECT q.*, c.name as customer_name, c.company as customer_company,
           c.address as customer_address, c.phone as customer_phone, c.gstin as customer_gstin
    FROM quotations q
    LEFT JOIN customers c ON q.customer_id = c.id
    ORDER BY q.created_at DESC
  `).all() as any[];
  res.json(rows);
});

quotationsRouter.get('/:id', (req, res) => {
  const q = db.prepare(`
    SELECT q.*, c.name as customer_name, c.company as customer_company,
           c.address as customer_address, c.phone as customer_phone, c.gstin as customer_gstin
    FROM quotations q
    LEFT JOIN customers c ON q.customer_id = c.id
    WHERE q.id = ?
  `).get(req.params.id);
  if (!q) return res.status(404).json({ error: 'Quotation not found' });
  res.json(q);
});

quotationsRouter.post('/', (req, res) => {
  const {
    customer_id, customer_name, customer_company, customer_address, customer_phone, customer_gstin,
    quotation_date, valid_until, from_location, to_location, material, num_bags, type_of_packing,
    said_to_contain, weight_kg, rate_type, rate_amount, distance_km, freight, total_amount,
    gst_percent, gst_amount, grand_total, terms, notes, status
  } = req.body;
  const quotation_no = nextQuotationNo();
  try {
    const result = db.prepare(`
      INSERT INTO quotations (quotation_no, customer_id, customer_name, customer_company,
        customer_address, customer_phone, customer_gstin, quotation_date, valid_until,
        from_location, to_location, material, num_bags, type_of_packing, said_to_contain,
        weight_kg, rate_type, rate_amount, distance_km, freight, total_amount,
        gst_percent, gst_amount, grand_total, terms, notes, status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(quotation_no, customer_id ?? null, customer_name, customer_company ?? null,
      customer_address ?? null, customer_phone ?? null, customer_gstin ?? null,
      quotation_date, valid_until ?? null, from_location ?? null, to_location ?? null,
      material ?? null, num_bags ?? null, type_of_packing ?? null, said_to_contain ?? null,
      weight_kg ?? null, rate_type ?? 'Fixed', rate_amount ?? 0, distance_km ?? null,
      freight ?? 0, total_amount ?? 0, gst_percent ?? 0, gst_amount ?? 0, grand_total ?? 0,
      terms ?? null, notes ?? null, status ?? 'Draft');
    res.status(201).json({ id: result.lastInsertRowid, quotation_no, ...req.body });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

quotationsRouter.put('/:id', (req, res) => {
  const {
    customer_id, customer_name, customer_company, customer_address, customer_phone, customer_gstin,
    quotation_date, valid_until, from_location, to_location, material, num_bags, type_of_packing,
    said_to_contain, weight_kg, rate_type, rate_amount, distance_km, freight, total_amount,
    gst_percent, gst_amount, grand_total, terms, notes, status
  } = req.body;
  try {
    db.prepare(`
      UPDATE quotations SET
        customer_id = ?, customer_name = ?, customer_company = ?, customer_address = ?,
        customer_phone = ?, customer_gstin = ?, quotation_date = ?, valid_until = ?,
        from_location = ?, to_location = ?, material = ?, num_bags = ?, type_of_packing = ?,
        said_to_contain = ?, weight_kg = ?, rate_type = ?, rate_amount = ?, distance_km = ?,
        freight = ?, total_amount = ?, gst_percent = ?, gst_amount = ?, grand_total = ?,
        terms = ?, notes = ?, status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(customer_id ?? null, customer_name, customer_company ?? null,
      customer_address ?? null, customer_phone ?? null, customer_gstin ?? null,
      quotation_date, valid_until ?? null, from_location ?? null, to_location ?? null,
      material ?? null, num_bags ?? null, type_of_packing ?? null, said_to_contain ?? null,
      weight_kg ?? null, rate_type ?? 'Fixed', rate_amount ?? 0, distance_km ?? null,
      freight ?? 0, total_amount ?? 0, gst_percent ?? 0, gst_amount ?? 0, grand_total ?? 0,
      terms ?? null, notes ?? null, status ?? 'Draft', req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

quotationsRouter.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM quotations WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
