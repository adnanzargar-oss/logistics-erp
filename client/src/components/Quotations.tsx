import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { Quotation } from '../types';
import { Plus, Edit2, Trash2, FileText, Eye, Printer, Search, X } from 'lucide-react';
import Modal from './Modal';
import { printQuotation } from './PrintQuotation';
import {
  PageHeader, StatTile, StatusBadge, FilterTabs, SearchInput,
  btnPrimaryCls, btnSecondaryCls, inputCls, selectCls, labelCls, cardCls,
} from './ui';

export default function Quotations() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState<Quotation | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Quotation>({
    quotation_no: '', customer_id: undefined, customer_name: '', customer_company: '',
    customer_address: '', customer_phone: '', customer_gstin: '',
    quotation_date: new Date().toISOString().slice(0, 10), valid_until: '',
    from_location: '', to_location: '', material: '', num_bags: undefined,
    type_of_packing: '', said_to_contain: '', weight_kg: undefined, rate_type: 'Fixed',
    rate_amount: 0, distance_km: undefined, freight: 0, total_amount: 0,
    gst_percent: 0, gst_amount: 0, grand_total: 0, terms: '', notes: '', status: 'Draft',
  });
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    api.quotations.list().then(setQuotations);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditId(null);
    setForm({ ...form, quotation_date: new Date().toISOString().slice(0, 10), status: 'Draft' });
    setModal(true);
  };
  const openEdit = (q: Quotation) => {
    setEditId(q.id ?? null);
    setForm(q);
    setModal(true);
  };

  const updateField = (field: string, value: any) => {
    const updated = { ...form, [field]: value };

    const rateAmount = Number(updated.rate_amount) || 0;
    const freight = Number(updated.freight) || 0;
    const totalAmount = Number(updated.total_amount) || 0;
    const gstPercent = Number(updated.gst_percent) || 0;
    let gstAmount = Number(updated.gst_amount) || 0;

    // Auto-calculate total_amount from rate_amount + freight if not manually overridden
    if (['rate_amount', 'freight'].includes(field)) {
      updated.total_amount = rateAmount + freight;
    }

    // Recalculate GST amount from percent if percent changed
    if (field === 'gst_percent' && updated.total_amount) {
      gstAmount = updated.total_amount * (gstPercent / 100);
      updated.gst_amount = gstAmount;
    }
    // Recalculate GST percent from amount if amount changed
    if (field === 'gst_amount' && updated.total_amount) {
      updated.gst_percent = (gstAmount / updated.total_amount) * 100;
    }

    // Grand total = total_amount + gst_amount
    updated.grand_total = Number(updated.total_amount) + gstAmount;

    setForm(updated);
  };

  const save = async () => {
    if (!form.customer_name.trim()) { alert('Customer name is required'); return; }
    if (editId) await api.quotations.update(editId, form);
    else await api.quotations.create(form);
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this quotation?')) {
      await api.quotations.delete(id);
      load();
    }
  };

  const q = searchText.toLowerCase();
  const filtered = quotations.filter((item) => {
    if (!item) return false;
    const match = !q ||
      item.quotation_no?.toLowerCase().includes(q) ||
      item.customer_name?.toLowerCase().includes(q) ||
      item.customer_company?.toLowerCase().includes(q);
    if (!match) return false;
    if (filterStatus && item.status !== filterStatus) return false;
    return true;
  });

  const totalValue = filtered.reduce((s, item) => s + (item.grand_total || 0), 0);

  const statusColors: Record<string, string> = {
    Draft: 'bg-gray-100 text-gray-700',
    Sent: 'bg-blue-100 text-blue-700',
    Accepted: 'bg-green-100 text-green-700',
    Rejected: 'bg-rose-100 text-rose-700',
    Expired: 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={FileText}
        title="Quotations"
        subtitle="Create and manage customer quotations"
        actions={
          <button onClick={openCreate} className={btnPrimaryCls}>
            <Plus size={15} /> New Quotation
          </button>
        }
      />

      {/* Summary KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <StatTile label="Total Quotations" value={quotations.length.toLocaleString('en-IN')} icon={FileText} />
        <StatTile
          label="Total Value"
          value={`₹${totalValue.toLocaleString('en-IN')}`}
          icon={FileText}
          iconBg="bg-indigo-50 dark:bg-indigo-950/70"
          iconColor="text-indigo-600 dark:text-indigo-400"
        />
        <StatTile
          label="Drafts"
          value={quotations.filter((q) => q.status === 'Draft').length.toLocaleString('en-IN')}
          icon={FileText}
          iconBg="bg-amber-50 dark:bg-amber-950/70"
          iconColor="text-amber-600 dark:text-amber-400"
        />
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 sm:max-w-md">
          <SearchInput value={searchText} onChange={setSearchText} placeholder="Search quotation no, customer..." className="flex-1" />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={selectCls}
          >
            <option value="">All Status</option>
            <option>Draft</option>
            <option>Sent</option>
            <option>Accepted</option>
            <option>Rejected</option>
            <option>Expired</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[11px] text-gray-400 dark:text-slate-400 uppercase tracking-wider bg-gray-50/70 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800">
                <th className="text-left py-3 px-4 font-medium">Quotation No</th>
                <th className="text-left py-3 px-4 font-medium">Customer</th>
                <th className="text-left py-3 px-4 font-medium">Date</th>
                <th className="text-left py-3 px-4 font-medium">Valid Until</th>
                <th className="text-left py-3 px-4 font-medium">From → To</th>
                <th className="text-right py-3 px-4 font-medium">Grand Total</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-gray-50/50 cursor-pointer transition-colors">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">{q.quotation_no}</td>
                  <td className="py-3 px-4 text-xs text-gray-700 dark:text-slate-200 truncate max-w-[140px]">{q.customer_name}</td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">{q.quotation_date ? new Date(q.quotation_date).toLocaleDateString('en-IN') : '-'}</td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">{q.valid_until ? new Date(q.valid_until).toLocaleDateString('en-IN') : '-'}</td>
                  <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300 whitespace-nowrap">{q.from_location || '-'} → {q.to_location || '-'}</td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-slate-100 tabular-nums">₹{(q.grand_total ?? 0).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4"><StatusBadge status={q.status} /></td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setDetail(q)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title="View"
                      >
                        <Eye size={14} className="text-gray-500 dark:text-slate-400" />
                      </button>
                      <button
                        onClick={() => openEdit(q)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Edit"
                      >
                        <Edit2 size={14} className="text-gray-500 dark:text-slate-400" />
                      </button>
                      <button
                        onClick={async () => {
                          const settings = await api.companySettings.get().catch(() => ({}));
                          const bankInfo = api.companySettings.mapToBankInfo(settings);
                          printQuotation(q, bankInfo);
                        }}
                        className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors" title="Print"
                      >
                        <Printer size={14} className="text-indigo-500 dark:text-indigo-400" />
                      </button>
                      <button
                        onClick={() => remove(q.id!)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors" title="Delete"
                      >
                        <Trash2 size={14} className="text-rose-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">No quotations found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Edit Quotation' : 'New Quotation'} wide>
        <div className="space-y-4 text-sm">
          {/* Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Customer Name *</label>
              <input value={form.customer_name} onChange={(e) => updateField('customer_name', e.target.value)} className={inputCls} placeholder="Customer name" />
            </div>
            <div>
              <label className={labelCls}>Company</label>
              <input value={form.customer_company || ''} onChange={(e) => updateField('customer_company', e.target.value)} className={inputCls} placeholder="Company" />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Address</label>
              <input value={form.customer_address || ''} onChange={(e) => updateField('customer_address', e.target.value)} className={inputCls} placeholder="Address" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input value={form.customer_phone || ''} onChange={(e) => updateField('customer_phone', e.target.value)} placeholder="Phone" className={inputCls} />
              <input value={form.customer_gstin || ''} onChange={(e) => updateField('customer_gstin', e.target.value.toUpperCase())} placeholder="GSTIN" className={inputCls} />
            </div>
          </div>

          {/* Dates & Locations */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Quotation Date *</label>
              <input type="date" value={form.quotation_date} onChange={(e) => updateField('quotation_date', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Valid Until</label>
              <input type="date" value={form.valid_until || ''} onChange={(e) => updateField('valid_until', e.target.value)} className={inputCls} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelCls}>From Location</label>
              <input value={form.from_location || ''} onChange={(e) => updateField('from_location', e.target.value)} className={inputCls} placeholder="From" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelCls}>To Location</label>
              <input value={form.to_location || ''} onChange={(e) => updateField('to_location', e.target.value)} className={inputCls} placeholder="To" />
            </div>
          </div>

          {/* Material */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelCls}>Material</label>
              <input value={form.material || ''} onChange={(e) => updateField('material', e.target.value)} className={inputCls} placeholder="Material" />
            </div>
            <div>
              <label className={labelCls}>No. of Bags</label>
              <input type="number" value={form.num_bags ?? ''} onChange={(e) => updateField('num_bags', e.target.value ? Number(e.target.value) : undefined)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Type of Packing</label>
              <input value={form.type_of_packing || ''} onChange={(e) => updateField('type_of_packing', e.target.value)} className={inputCls} placeholder="Packing" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelCls}>Said to Contain</label>
              <input value={form.said_to_contain || ''} onChange={(e) => updateField('said_to_contain', e.target.value)} className={inputCls} placeholder="Contents" />
            </div>
          </div>

          {/* Weights & Distance */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Weight (kg)</label>
              <input type="number" value={form.weight_kg ?? ''} onChange={(e) => updateField('weight_kg', e.target.value ? Number(e.target.value) : undefined)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Distance (km)</label>
              <input type="number" value={form.distance_km ?? ''} onChange={(e) => updateField('distance_km', e.target.value ? Number(e.target.value) : undefined)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Rate Type</label>
              <select value={form.rate_type || 'Fixed'} onChange={(e) => updateField('rate_type', e.target.value)} className={selectCls}>
                <option>Fixed</option>
                <option>Per Kg</option>
                <option>Per Km</option>
              </select>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelCls}>Rate Amount</label>
              <input type="number" value={form.rate_amount ?? ''} onChange={(e) => updateField('rate_amount', e.target.value === '' ? undefined : Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Freight</label>
              <input type="number" value={form.freight ?? ''} onChange={(e) => updateField('freight', e.target.value === '' ? undefined : Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Total Amount</label>
              <input type="number" value={form.total_amount ?? ''} onChange={(e) => updateField('total_amount', e.target.value === '' ? undefined : Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>GST %</label>
              <input type="number" value={form.gst_percent ?? ''} onChange={(e) => updateField('gst_percent', e.target.value === '' ? undefined : Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>GST Amount</label>
              <input type="number" value={form.gst_amount ?? ''} onChange={(e) => updateField('gst_amount', e.target.value === '' ? undefined : Number(e.target.value))} className={inputCls} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelCls}>Grand Total</label>
              <input type="number" value={form.grand_total ?? ''} readOnly className={`${inputCls} bg-gray-100 dark:bg-slate-800 font-bold`} />
            </div>
          </div>

          {/* Status & Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Status</label>
              <select value={form.status || 'Draft'} onChange={(e) => updateField('status', e.target.value)} className={selectCls}>
                <option>Draft</option>
                <option>Sent</option>
                <option>Accepted</option>
                <option>Rejected</option>
                <option>Expired</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelCls}>Terms &amp; Conditions</label>
              <textarea value={form.terms || ''} onChange={(e) => updateField('terms', e.target.value)} className={inputCls} rows={2} placeholder="Terms..." />
            </div>
          </div>

          {/* Notes */}
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Notes</label>
            <textarea value={form.notes || ''} onChange={(e) => updateField('notes', e.target.value)} className={inputCls} rows={2} placeholder="Notes..." />
          </div>

          <div className="flex justify-end gap-2.5 mt-5 pt-4 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setModal(false)} className={btnSecondaryCls}>Cancel</button>
            <button onClick={save} className={btnPrimaryCls}>Save Quotation</button>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Quotation: ${detail?.quotation_no || ''}`} wide>
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-gray-50/70 dark:bg-slate-800/50 p-3.5 rounded-xl border border-gray-100 dark:border-slate-800">
              <div>
                <span className="text-gray-400">Quotation No:</span>
                <span className="font-mono font-semibold text-gray-900 dark:text-slate-100">{detail.quotation_no}</span>
              </div>
              <div>
                <span className="text-gray-400">Date:</span>
                <span className="font-medium">{detail.quotation_date ? new Date(detail.quotation_date).toLocaleDateString('en-IN') : '-'}</span>
              </div>
              <div>
                <span className="text-gray-400">Valid Until:</span>
                <span className="font-medium">{detail.valid_until ? new Date(detail.valid_until).toLocaleDateString('en-IN') : '-'}</span>
              </div>
              <div>
                <span className="text-gray-400">Status:</span> <StatusBadge status={detail.status} />
              </div>
              <div>
                <span className="text-gray-400">Customer:</span>
                <span className="font-medium">{detail.customer_name}</span>
              </div>
              <div>
                <span className="text-gray-400">Company:</span>
                <span className="font-medium">{detail.customer_company || '-'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-blue-200/80 dark:border-blue-900/60 rounded-xl p-3 bg-blue-50/30 dark:bg-blue-950/20">
                <h4 className="font-semibold text-[11px] uppercase tracking-wider text-blue-800 dark:text-blue-300 mb-1">Customer Details</h4>
                <p className="text-xs font-semibold text-gray-900 dark:text-slate-100">{detail.customer_name}</p>
                <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">{detail.customer_address || '-'}</p>
                <p className="text-[11px] text-gray-600 dark:text-slate-300 mt-1">Phone: {detail.customer_phone || '-'} | GST: {detail.customer_gstin || '-'}</p>
              </div>
              <div className="border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl p-3 bg-emerald-50/30 dark:bg-emerald-950/20">
                <h4 className="font-semibold text-[11px] uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">Route</h4>
                <p className="text-xs font-semibold text-gray-900 dark:text-slate-100">{detail.from_location || '-'} → {detail.to_location || '-'}</p>
                <p className="text-[11px] text-gray-600 dark:text-slate-300 mt-1">Material: {detail.material || '-'}</p>
                <p className="text-[11px] text-gray-600 dark:text-slate-300 mt-1">Packing: {detail.type_of_packing || '-'}</p>
              </div>
            </div>

            <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3">
              <h4 className="font-semibold text-[11px] uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">Pricing</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs tabular-nums">
                <div>Freight: ₹{(detail.freight ?? 0).toLocaleString('en-IN')}</div>
                <div>Total: ₹{(detail.total_amount ?? 0).toLocaleString('en-IN')}</div>
                <div>GST %: {(detail.gst_percent ?? 0).toLocaleString('en-IN')}%</div>
                <div>GST Amt: ₹{(detail.gst_amount ?? 0).toLocaleString('en-IN')}</div>
                <div className="border-t border-gray-100 dark:border-slate-800 pt-1 font-semibold">Grand Total: ₹{(detail.grand_total ?? 0).toLocaleString('en-IN')}</div>
              </div>
            </div>

            {detail.notes && (
              <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3">
                <h4 className="font-semibold text-[11px] uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">Notes</h4>
                <p className="text-sm text-gray-700 dark:text-slate-200">{detail.notes}</p>
              </div>
            )}

            {detail.terms && (
              <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3">
                <h4 className="font-semibold text-[11px] uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">Terms</h4>
                <p className="text-sm text-gray-700 dark:text-slate-200">{detail.terms}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
              <button
                onClick={async () => {
                  const settings = await api.companySettings.get().catch(() => ({}));
                  const bankInfo = api.companySettings.mapToBankInfo(settings);
                  printQuotation(detail, bankInfo);
                }}
                className={btnPrimaryCls}
              >
                <Printer size={15} /> Print Quotation
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
