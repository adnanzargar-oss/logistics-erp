import { useEffect, useState, useCallback, useRef } from 'react';
import { api } from '../api';
import { Booking, Customer } from '../types';
import { Plus, Edit2, Trash2, BookOpen, Eye, Printer, X, Barcode, Package, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import Modal from './Modal';
import CustomerAutocomplete from './CustomerAutocomplete';
import { printLRR } from './PrintLRR';
import { printInvoice } from './PrintInvoice';
import { consumeDetailId } from '../hooks/useNavigate';
import {
  PageHeader,
  StatTile,
  StatusBadge,
  FilterTabs,
  SearchInput,
  btnPrimaryCls,
  btnSecondaryCls,
  btnDangerCls,
  cardCls,
  inputCls,
  selectCls,
  labelCls,
  tableHeadRowCls,
  tableBodyCls,
  tableRowCls,
} from './ui';

const COMPANY = {
  name: 'Planet Transport Pvt Ltd.',
  regdOffice: 'Tengpora, Bypass Batamaloo, Srinagar, J&K',
  deliveryAddress: 'Tengpora Bypass, Near New City Hospital',
  phone: '9419428505, 9906661400',
};

const emptyForm = (): Booking => ({
  booking_no: '',
  customer_id: undefined,
  pickup_location: '',
  delivery_location: '',
  pickup_date: '',
  delivery_date: '',
  lr_date: new Date().toISOString().slice(0, 10),
  from_location: '',
  to_location: '',
  consignor_name: '',
  consignor_address: '',
  consignor_gstin: '',
  consignor_contact: '',
  consignee_name: '',
  consignee_address: '',
  consignee_gstin: '',
  consignee_contact: '',
  consignee_delivery_address: '',
  num_bags: undefined,
  type_of_packing: '',
  said_to_contain: '',
  actual_weight: undefined,
  charged_weight: undefined,
  private_marka: '',
  material_invoice_no: '',
  material_invoice_date: '',
  material_invoice_amt: undefined,
  freight: 0,
  eway_bill_charges: 0,
  previous_freight: 0,
  door_delivery: 0,
  consignment_charges: 0,
  other_charges: 0,
  total_charges: 0,
  discount: 0,
  grand_total: 0,
  eway_bill_no: '',
  eway_expiry_date: '',
  material: '',
  weight_kg: undefined,
  distance_km: undefined,
  rate_type: 'Fixed',
  rate_amount: 0,
  total_amount: 0,
  status: 'Booked',
  invoice_no: '',
  notes: '',
  paid: 0,
  paid_by: '',
});

function calcCharges(c: Partial<Booking>): Partial<Booking> {
  const total =
    (c.freight ?? 0) +
    (c.eway_bill_charges ?? 0) +
    (c.previous_freight ?? 0) +
    (c.door_delivery ?? 0) +
    (c.consignment_charges ?? 0) +
    (c.other_charges ?? 0);
  return { total_charges: total, grand_total: total - (c.discount ?? 0) };
}

export default function Bookings({ tabs, actions }: { tabs?: string[] | null; actions?: string[] | null }) {
  const canCreate = !actions || actions.includes('create');
  const canEdit = !actions || actions.includes('edit');
  const canDelete = !actions || actions.includes('delete');
  const allowedTabs = tabs ? (['today', 'history'] as const).filter((t) => tabs.includes(t)) : (['today', 'history'] as const);
  const defaultTab = allowedTabs[0] || 'today';
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [tab, setTab] = useState<'today' | 'history'>(defaultTab);
  const [searchText, setSearchText] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterConsignor, setFilterConsignor] = useState('');
  const [filterConsignee, setFilterConsignee] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState<Booking | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Booking>(emptyForm());
  const [scannerOpen, setScannerOpen] = useState(false);
  const scannerRef = useRef<any>(null);

  const startScanner = async () => {
    setScannerOpen(true);
    setTimeout(async () => {
      const el = document.getElementById('barcode-scanner-booking');
      if (!el) return;
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('barcode-scanner-booking');
      scannerRef.current = scanner;
      scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 100 } },
          (text: string) => {
            stopScanner();
            setSearchText(text);
          },
          () => {}
        )
        .catch(() => {});
    }, 300);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {}
      try {
        scannerRef.current.clear();
      } catch {}
      scannerRef.current = null;
    }
    setScannerOpen(false);
  };

  const load = useCallback(
    () => Promise.all([api.bookings.list().then(setBookings), api.customers.list().then(setCustomers)]),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const id = consumeDetailId();
    if (id) api.bookings.get(id).then(setDetail);
  }, []);

  const openCreate = () => {
    setEditId(null);
    setForm({ ...emptyForm(), lr_date: new Date().toISOString().slice(0, 10) });
    setModal(true);
  };
  const openEdit = (b: Booking) => {
    setEditId(b.id ?? null);
    setForm(b);
    setModal(true);
  };

  const updateField = (field: string, value: any) => {
    const updated = { ...form, [field]: value };
    if (
      [
        'freight',
        'eway_bill_charges',
        'previous_freight',
        'door_delivery',
        'consignment_charges',
        'other_charges',
        'discount',
      ].includes(field)
    ) {
      const charges = calcCharges(updated);
      Object.assign(updated, charges);
    }
    setForm(updated);
  };

  const onConsignorSelect = (c: Customer) => {
    setForm((f) => ({
      ...f,
      consignor_address: c.address || f.consignor_address,
      consignor_gstin: c.gstin || f.consignor_gstin,
      consignor_contact: c.phone || f.consignor_contact,
    }));
  };
  const onConsigneeSelect = (c: Customer) => {
    setForm((f) => ({
      ...f,
      consignee_address: c.address || f.consignee_address,
      consignee_gstin: c.gstin || f.consignee_gstin,
      consignee_contact: c.phone || f.consignee_contact,
    }));
  };

  const save = async () => {
    if (editId) await api.bookings.update(editId, form);
    else await api.bookings.create(form);
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this booking?')) {
      await api.bookings.delete(id);
      load();
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const todayBookings = bookings.filter((b) => b.lr_date === today || b.created_at?.startsWith(today));
  const historyBookings = bookings.filter((b) => b.lr_date !== today && !b.created_at?.startsWith(today));

  const activeFilters: { label: string; onClear: () => void }[] = [];
  if (filterDateFrom) activeFilters.push({ label: `From: ${filterDateFrom}`, onClear: () => setFilterDateFrom('') });
  if (filterDateTo) activeFilters.push({ label: `To: ${filterDateTo}`, onClear: () => setFilterDateTo('') });
  if (filterConsignor) activeFilters.push({ label: `Consignor: ${filterConsignor}`, onClear: () => setFilterConsignor('') });
  if (filterConsignee) activeFilters.push({ label: `Consignee: ${filterConsignee}`, onClear: () => setFilterConsignee('') });
  if (filterStatus) activeFilters.push({ label: `Status: ${filterStatus}`, onClear: () => setFilterStatus('') });

  const q = searchText.toLowerCase();
  const source = tab === 'today' ? todayBookings : historyBookings;
  const filteredBookings = source.filter((b) => {
    if (
      !q ||
      b.booking_no?.toLowerCase().includes(q) ||
      b.consignor_name?.toLowerCase().includes(q) ||
      b.consignee_name?.toLowerCase().includes(q) ||
      b.from_location?.toLowerCase().includes(q) ||
      b.to_location?.toLowerCase().includes(q) ||
      b.vehicle_reg?.toLowerCase().includes(q)
    ) {
      // passes search text
    } else return false;
    if (filterDateFrom && (b.lr_date || '') < filterDateFrom) return false;
    if (filterDateTo && (b.lr_date || '') > filterDateTo) return false;
    if (filterConsignor && !b.consignor_name?.toLowerCase().includes(filterConsignor.toLowerCase())) return false;
    if (filterConsignee && !b.consignee_name?.toLowerCase().includes(filterConsignee.toLowerCase())) return false;
    if (filterStatus && b.status !== filterStatus) return false;
    return true;
  });

  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const activeCount = bookings.filter((b) => b.status === 'Booked' || b.status === 'In Progress').length;
  const totalValue = filteredBookings.reduce((sum, b) => sum + (b.grand_total ?? 0), 0);

  const tabItems = [
    ...(allowedTabs.includes('today') ? [{ id: 'today' as const, label: 'Today', count: todayBookings.length }] : []),
    ...(allowedTabs.includes('history') ? [{ id: 'history' as const, label: 'History', count: historyBookings.length }] : []),
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={BookOpen}
        title="Bookings / LRR"
        subtitle="Manage consignment notes, freight charges, and dispatch statuses"
        actions={
          canCreate && (
            <button onClick={openCreate} className={btnPrimaryCls}>
              <Plus size={15} /> New LRR
            </button>
          )
        }
      />

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatTile label="Total LRR" value={bookings.length.toLocaleString('en-IN')} icon={Package} />
        <StatTile
          label="Active / In Progress"
          value={activeCount.toLocaleString('en-IN')}
          icon={Clock}
          iconBg="bg-amber-50 dark:bg-amber-950/70"
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatTile
          label="Completed"
          value={completedCount.toLocaleString('en-IN')}
          icon={CheckCircle2}
          iconBg="bg-emerald-50 dark:bg-emerald-950/70"
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatTile
          label={tab === 'today' ? "Today's Freight" : 'Filtered Freight'}
          value={`₹${totalValue.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          iconBg="bg-violet-50 dark:bg-violet-950/70"
          iconColor="text-violet-600 dark:text-violet-400"
        />
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          tabs={tabItems}
          active={tab}
          onChange={(t) => {
            setTab(t);
            setSearchText('');
          }}
        />
        <div className="flex items-center gap-2 flex-1 sm:max-w-md">
          <SearchInput
            value={searchText}
            onChange={setSearchText}
            placeholder="Search LRR, consignor, consignee..."
            className="flex-1"
          />
          <button
            onClick={startScanner}
            className={`${btnSecondaryCls} px-3`}
            title="Scan barcode"
          >
            <Barcode size={16} />
          </button>
        </div>
      </div>

      {/* Filter Panel - History only */}
      {tab === 'history' && (
        <div className={`${cardCls} p-4`}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div>
              <label className={labelCls}>Date From</label>
              <input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                className={`${inputCls} py-1.5 text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Date To</label>
              <input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                className={`${inputCls} py-1.5 text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Consignor</label>
              <input
                value={filterConsignor}
                onChange={(e) => setFilterConsignor(e.target.value)}
                placeholder="Name..."
                className={`${inputCls} py-1.5 text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Consignee</label>
              <input
                value={filterConsignee}
                onChange={(e) => setFilterConsignee(e.target.value)}
                placeholder="Name..."
                className={`${inputCls} py-1.5 text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className={`${selectCls} py-1.5 text-xs`}
              >
                <option value="">All</option>
                <option>Booked</option>
                <option>In Progress</option>
                <option>Completed</option>
                <option>Pending</option>
                <option>Cancelled</option>
              </select>
            </div>
          </div>
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
              <span className="text-[11px] text-gray-400 font-medium mr-1">Active:</span>
              {activeFilters.map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 rounded-full text-[11px] font-medium"
                >
                  {f.label}
                  <button onClick={f.onClear} className="hover:text-indigo-900 dark:hover:text-indigo-100">
                    <X size={12} />
                  </button>
                </span>
              ))}
              <button
                onClick={() => {
                  setFilterDateFrom('');
                  setFilterDateTo('');
                  setFilterConsignor('');
                  setFilterConsignee('');
                  setFilterStatus('');
                }}
                className="text-[11px] text-gray-400 hover:text-rose-500 ml-1 font-medium"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">LR #</th>
                <th className="text-left py-3 px-4 font-medium">Date</th>
                <th className="text-left py-3 px-4 font-medium">Consignor</th>
                <th className="text-left py-3 px-4 font-medium">Consignee</th>
                <th className="text-left py-3 px-4 font-medium">From → To</th>
                <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                <th className="text-right py-3 px-4 font-medium">Grand Total</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {filteredBookings.map((b) => (
                <tr key={b.id} className={tableRowCls}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                    {b.booking_no}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {b.lr_date ? new Date(b.lr_date).toLocaleDateString('en-IN') : '-'}
                  </td>
                  <td className="py-3 px-4 max-w-[140px] truncate text-xs text-gray-700 dark:text-slate-200">
                    {b.consignor_name || '-'}
                  </td>
                  <td className="py-3 px-4 max-w-[140px] truncate text-xs text-gray-500 dark:text-slate-400">
                    {b.consignee_name || '-'}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300 whitespace-nowrap">
                    {b.from_location || '-'} → {b.to_location || '-'}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-gray-700 dark:text-slate-300">
                    {b.vehicle_reg || '-'}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                    ₹{(b.grand_total ?? 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={b.status || 'Booked'} />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setDetail(b)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye size={14} className="text-gray-500 dark:text-slate-400" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => openEdit(b)}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} className="text-gray-500 dark:text-slate-400" />
                        </button>
                      )}
                      <button
                        onClick={async () => {
                          const settings = await api.companySettings.get().catch(() => ({}));
                          const bankInfo = api.companySettings.mapToBankInfo(settings);
                          const company = {
                            name: settings.company_name || 'Planet Transport Pvt Ltd.',
                            regdOffice: settings.company_address || 'Tengpora, Bypass Batamaloo, Srinagar, J&K',
                            phone: settings.company_phone || '9419428505, 9906661400',
                            gstin: settings.company_gstin || '01AAOCP0974B1ZQ',
                          };
                          printLRR(b, company, bankInfo);
                        }}
                        className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors"
                        title="Print"
                      >
                        <Printer size={14} className="text-indigo-500 dark:text-indigo-400" />
                      </button>
                      {canDelete && (
                        <button
                          onClick={() => remove(b.id!)}
                          className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} className="text-rose-500" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Edit LRR' : 'New LRR / Consignment Note'} wide>
        <div className="space-y-4 text-sm">
          {/* LR Date, From, To */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>LR Date</label>
              <input
                type="date"
                value={form.lr_date || ''}
                onChange={(e) => updateField('lr_date', e.target.value)}
                className={`${inputCls} py-1.5 text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>From</label>
              <select
                value={form.from_location || ''}
                onChange={(e) => updateField('from_location', e.target.value)}
                className={`${selectCls} py-1.5 text-xs`}
              >
                <option value="">Select</option>
                <option>Delhi</option>
                <option>Srinagar</option>
                <option>Agra</option>
                <option>Panipat</option>
                <option>Amritsar</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>To</label>
              <select
                value={form.to_location || ''}
                onChange={(e) => updateField('to_location', e.target.value)}
                className={`${selectCls} py-1.5 text-xs`}
              >
                <option value="">Select</option>
                <option>Delhi</option>
                <option>Srinagar</option>
                <option>Agra</option>
                <option>Panipat</option>
                <option>Amritsar</option>
              </select>
            </div>
          </div>

          {/* Consignor & Consignee */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="border border-blue-200/80 dark:border-blue-900/60 rounded-xl p-3.5 bg-blue-50/40 dark:bg-blue-950/20">
              <h3 className="font-semibold text-blue-800 dark:text-blue-300 text-[11px] uppercase tracking-wider mb-2.5">
                Consignor (Sender)
              </h3>
              <div className="space-y-2">
                <CustomerAutocomplete
                  customers={customers}
                  value={form.consignor_name || ''}
                  onChange={(v) => updateField('consignor_name', v)}
                  onSelect={onConsignorSelect}
                  placeholder="Name"
                />
                <textarea
                  value={form.consignor_address || ''}
                  onChange={(e) => updateField('consignor_address', e.target.value)}
                  placeholder="Address"
                  className={`${inputCls} py-1.5 text-xs`}
                  rows={2}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={form.consignor_gstin || ''}
                    onChange={(e) => updateField('consignor_gstin', e.target.value.toUpperCase())}
                    placeholder="GSTIN No"
                    className={`${inputCls} py-1.5 text-xs`}
                  />
                  <input
                    value={form.consignor_contact || ''}
                    onChange={(e) => updateField('consignor_contact', e.target.value)}
                    placeholder="Contact"
                    className={`${inputCls} py-1.5 text-xs`}
                  />
                </div>
              </div>
            </div>

            <div className="border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl p-3.5 bg-emerald-50/40 dark:bg-emerald-950/20">
              <h3 className="font-semibold text-emerald-800 dark:text-emerald-300 text-[11px] uppercase tracking-wider mb-2.5">
                Consignee (Receiver)
              </h3>
              <div className="space-y-2">
                <CustomerAutocomplete
                  customers={customers}
                  value={form.consignee_name || ''}
                  onChange={(v) => updateField('consignee_name', v)}
                  onSelect={onConsigneeSelect}
                  placeholder="Name"
                />
                <textarea
                  value={form.consignee_address || ''}
                  onChange={(e) => updateField('consignee_address', e.target.value)}
                  placeholder="Address"
                  className={`${inputCls} py-1.5 text-xs`}
                  rows={2}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={form.consignee_gstin || ''}
                    onChange={(e) => updateField('consignee_gstin', e.target.value.toUpperCase())}
                    placeholder="GSTIN No"
                    className={`${inputCls} py-1.5 text-xs`}
                  />
                  <input
                    value={form.consignee_contact || ''}
                    onChange={(e) => updateField('consignee_contact', e.target.value)}
                    placeholder="Contact"
                    className={`${inputCls} py-1.5 text-xs`}
                  />
                </div>
                <textarea
                  value={form.consignee_delivery_address || ''}
                  onChange={(e) => updateField('consignee_delivery_address', e.target.value)}
                  placeholder="Delivery Address"
                  className={`${inputCls} py-1.5 text-xs`}
                  rows={1}
                />
              </div>
            </div>
          </div>

          {/* Material Information */}
          <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3.5 bg-gray-50/50 dark:bg-slate-800/30">
            <h3 className="font-semibold text-gray-700 dark:text-slate-300 text-[11px] uppercase tracking-wider mb-2.5">
              Material Information
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">No. of Nags</label>
                <input
                  type="number"
                  value={form.num_bags ?? ''}
                  onChange={(e) => updateField('num_bags', e.target.value ? Number(e.target.value) : undefined)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Type of Packing</label>
                <input
                  value={form.type_of_packing || ''}
                  onChange={(e) => updateField('type_of_packing', e.target.value)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Said to Contain</label>
                <input
                  value={form.said_to_contain || ''}
                  onChange={(e) => updateField('said_to_contain', e.target.value)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Actual Weight (kg)</label>
                <input
                  type="number"
                  value={form.actual_weight ?? ''}
                  onChange={(e) => updateField('actual_weight', e.target.value ? Number(e.target.value) : undefined)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Charged Weight (kg)</label>
                <input
                  type="number"
                  value={form.charged_weight ?? ''}
                  onChange={(e) => updateField('charged_weight', e.target.value ? Number(e.target.value) : undefined)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Private Marka</label>
                <input
                  value={form.private_marka || ''}
                  onChange={(e) => updateField('private_marka', e.target.value)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-slate-800 mt-3 pt-3">
              <h4 className="text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase mb-2">
                Material Invoice
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={form.material_invoice_no || ''}
                  onChange={(e) => updateField('material_invoice_no', e.target.value)}
                  placeholder="Invoice No"
                  className={`${inputCls} py-1.5 text-xs`}
                />
                <input
                  type="date"
                  value={form.material_invoice_date || ''}
                  onChange={(e) => updateField('material_invoice_date', e.target.value)}
                  className={`${inputCls} py-1.5 text-xs`}
                />
                <input
                  type="number"
                  value={form.material_invoice_amt ?? ''}
                  onChange={(e) =>
                    updateField('material_invoice_amt', e.target.value === '' ? undefined : Number(e.target.value))
                  }
                  placeholder="Invoice Amount"
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
            </div>
          </div>

          {/* Charges */}
          <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3.5 bg-gray-50/50 dark:bg-slate-800/30">
            <h3 className="font-semibold text-gray-700 dark:text-slate-300 text-[11px] uppercase tracking-wider mb-2.5">
              Charges (To Pay)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Freight</label>
                <input
                  type="number"
                  value={form.freight ?? ''}
                  onChange={(e) => updateField('freight', e.target.value === '' ? undefined : Number(e.target.value))}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">E-Way Bill Charges</label>
                <input
                  type="number"
                  value={form.eway_bill_charges ?? ''}
                  onChange={(e) =>
                    updateField('eway_bill_charges', e.target.value === '' ? undefined : Number(e.target.value))
                  }
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Previous Freight</label>
                <input
                  type="number"
                  value={form.previous_freight ?? ''}
                  onChange={(e) =>
                    updateField('previous_freight', e.target.value === '' ? undefined : Number(e.target.value))
                  }
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Door Delivery</label>
                <input
                  type="number"
                  value={form.door_delivery ?? ''}
                  onChange={(e) =>
                    updateField('door_delivery', e.target.value === '' ? undefined : Number(e.target.value))
                  }
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Consignment Charges</label>
                <input
                  type="number"
                  value={form.consignment_charges ?? ''}
                  onChange={(e) =>
                    updateField('consignment_charges', e.target.value === '' ? undefined : Number(e.target.value))
                  }
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Other Charges</label>
                <input
                  type="number"
                  value={form.other_charges ?? ''}
                  onChange={(e) =>
                    updateField('other_charges', e.target.value === '' ? undefined : Number(e.target.value))
                  }
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 dark:text-slate-300 mb-1">Total</label>
                <input
                  type="number"
                  value={form.total_charges ?? ''}
                  readOnly
                  className={`${inputCls} py-1.5 text-xs bg-gray-100 dark:bg-slate-800 font-bold`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">Discount</label>
                <input
                  type="number"
                  value={form.discount ?? ''}
                  onChange={(e) => updateField('discount', e.target.value === '' ? undefined : Number(e.target.value))}
                  className={`${inputCls} py-1.5 text-xs`}
                />
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`text-xs font-semibold ${form.paid ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {form.paid ? 'Paid' : 'To Be Paid'}
                </span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paid: form.paid ? 0 : 1 } as Booking)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    form.paid ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      form.paid ? 'translate-x-[18px]' : 'translate-x-[2px]'
                    }`}
                  />
                </button>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paid_by: 'consignor' } as Booking)}
                    className={`px-2.5 py-0.5 text-[11px] rounded-lg font-medium border transition-colors ${
                      form.paid_by === 'consignor'
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-950/70 dark:border-indigo-700 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400'
                    }`}
                  >
                    Consignor
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paid_by: 'consignee' } as Booking)}
                    className={`px-2.5 py-0.5 text-[11px] rounded-lg font-medium border transition-colors ${
                      form.paid_by === 'consignee'
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-950/70 dark:border-indigo-700 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400'
                    }`}
                  >
                    Consignee
                  </button>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-gray-500 dark:text-slate-400">Grand Total:</span>
                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  ₹{(form.grand_total ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* E-Way Bill */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>E-Way Bill No</label>
              <input
                value={form.eway_bill_no || ''}
                onChange={(e) => updateField('eway_bill_no', e.target.value.toUpperCase())}
                className={`${inputCls} py-1.5 text-xs`}
                style={{ textTransform: 'uppercase' }}
              />
            </div>
            <div>
              <label className={labelCls}>E-Way Expiry Date</label>
              <input
                type="date"
                value={form.eway_expiry_date || ''}
                onChange={(e) => updateField('eway_expiry_date', e.target.value)}
                className={`${inputCls} py-1.5 text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select
                value={form.status || 'Booked'}
                onChange={(e) => updateField('status', e.target.value)}
                className={`${selectCls} py-1.5 text-xs`}
              >
                <option>Booked</option>
                <option>In Progress</option>
                <option>Completed</option>
                <option>Pending</option>
                <option>Cancelled</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Notes</label>
            <textarea
              value={form.notes || ''}
              onChange={(e) => updateField('notes', e.target.value)}
              className={`${inputCls} py-1.5 text-xs`}
              rows={2}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 mt-5 pt-4 border-t border-gray-100 dark:border-slate-800">
          <button onClick={() => setModal(false)} className={btnSecondaryCls}>
            Cancel
          </button>
          <button onClick={save} className={btnPrimaryCls}>
            Save LRR
          </button>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`LRR: ${detail?.booking_no || ''}`} wide>
        {detail && <LRRDetailView booking={detail} />}
      </Modal>

      <Modal open={scannerOpen} onClose={stopScanner} title="Scan Barcode">
        <div className="flex flex-col items-center gap-3">
          <div id="barcode-scanner-booking" className="w-full max-w-sm aspect-[3/2] bg-slate-950 rounded-xl overflow-hidden" />
          <p className="text-xs text-gray-500 dark:text-slate-400">Point camera at the barcode on the LRR</p>
          <button onClick={stopScanner} className={btnDangerCls}>
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}

function LRRDetailView({ booking }: { booking: Booking }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="text-center border-b border-gray-100 dark:border-slate-800 pb-3">
        <h3 className="font-bold text-gray-900 dark:text-slate-100">{COMPANY.name}</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {COMPANY.regdOffice} | {COMPANY.phone}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 text-xs bg-gray-50/70 dark:bg-slate-800/50 p-3 rounded-xl border border-gray-100 dark:border-slate-800">
        <div>
          <span className="text-gray-400">LR No:</span>{' '}
          <span className="font-mono font-semibold text-gray-900 dark:text-slate-100">{booking.booking_no}</span>
        </div>
        <div>
          <span className="text-gray-400">Date:</span>{' '}
          <span className="font-medium">{booking.lr_date ? new Date(booking.lr_date).toLocaleDateString('en-IN') : '-'}</span>
        </div>
        <div>
          <span className="text-gray-400">Route:</span>{' '}
          <span className="font-medium">
            {booking.from_location || '-'} → {booking.to_location || '-'}
          </span>
        </div>
        <div>
          <span className="text-gray-400">Vehicle:</span> <span className="font-medium">{booking.vehicle_reg || '-'}</span>
        </div>
        <div>
          <span className="text-gray-400">Driver:</span> <span className="font-medium">{booking.driver_name || '-'}</span>
        </div>
        <div>
          <span className="text-gray-400">Status:</span> <StatusBadge status={booking.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border border-blue-200/80 dark:border-blue-900/60 rounded-xl p-3 bg-blue-50/30 dark:bg-blue-950/20">
          <h4 className="font-semibold text-[11px] uppercase tracking-wider text-blue-800 dark:text-blue-300 mb-1">
            Consignor
          </h4>
          <p className="text-xs font-semibold text-gray-900 dark:text-slate-100">{booking.consignor_name || '-'}</p>
          <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">{booking.consignor_address}</p>
          <p className="text-[11px] text-gray-600 dark:text-slate-300 mt-1">
            GST: {booking.consignor_gstin || '-'} | {booking.consignor_contact || '-'}
          </p>
        </div>
        <div className="border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl p-3 bg-emerald-50/30 dark:bg-emerald-950/20">
          <h4 className="font-semibold text-[11px] uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
            Consignee
          </h4>
          <p className="text-xs font-semibold text-gray-900 dark:text-slate-100">{booking.consignee_name || '-'}</p>
          <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">{booking.consignee_address}</p>
          <p className="text-[11px] text-gray-600 dark:text-slate-300 mt-1">
            GST: {booking.consignee_gstin || '-'} | {booking.consignee_contact || '-'}
          </p>
          {booking.consignee_delivery_address && (
            <p className="text-[11px] text-gray-500 mt-0.5">Deliver to: {booking.consignee_delivery_address}</p>
          )}
        </div>
      </div>

      <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3">
        <h4 className="font-semibold text-[11px] uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">
          Material
        </h4>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
          <div>
            <span className="text-gray-400">Nags:</span> {booking.num_bags ?? '-'}
          </div>
          <div>
            <span className="text-gray-400">Packing:</span> {booking.type_of_packing || '-'}
          </div>
          <div className="md:col-span-2">
            <span className="text-gray-400">Contain:</span> {booking.said_to_contain || '-'}
          </div>
          <div>
            <span className="text-gray-400">Actual:</span> {booking.actual_weight ? `${booking.actual_weight} kg` : '-'}
          </div>
          <div>
            <span className="text-gray-400">Charged:</span> {booking.charged_weight ? `${booking.charged_weight} kg` : '-'}
          </div>
          <div className="md:col-span-3">
            <span className="text-gray-400">Marka:</span> {booking.private_marka || '-'}
          </div>
          <div className="md:col-span-3">
            <span className="text-gray-400">Invoice:</span> {booking.material_invoice_no || '-'}{' '}
            {booking.material_invoice_date ? `(${new Date(booking.material_invoice_date).toLocaleDateString()})` : ''} Amt:{' '}
            {(booking.material_invoice_amt ?? 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="border border-gray-200 dark:border-slate-800 rounded-xl p-3">
        <h4 className="font-semibold text-[11px] uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">
          Charges
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs tabular-nums">
          <div>Freight: ₹{(booking.freight ?? 0).toLocaleString('en-IN')}</div>
          <div>E-Way: ₹{(booking.eway_bill_charges ?? 0).toLocaleString('en-IN')}</div>
          <div>Prev Freight: ₹{(booking.previous_freight ?? 0).toLocaleString('en-IN')}</div>
          <div>Door Delivery: ₹{(booking.door_delivery ?? 0).toLocaleString('en-IN')}</div>
          <div>Consignment: ₹{(booking.consignment_charges ?? 0).toLocaleString('en-IN')}</div>
          <div>Other: ₹{(booking.other_charges ?? 0).toLocaleString('en-IN')}</div>
          <div className="border-t border-gray-100 dark:border-slate-800 pt-1 font-semibold">
            Total: ₹{(booking.total_charges ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="border-t border-gray-100 dark:border-slate-800 pt-1">
            Discount: ₹{(booking.discount ?? 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="text-right mt-2 pt-2 border-t border-gray-100 dark:border-slate-800">
          <span className="font-bold text-base text-indigo-600 dark:text-indigo-400 tabular-nums">
            Grand Total: ₹{(booking.grand_total ?? 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {booking.eway_bill_no && (
        <div className="text-xs text-gray-600 dark:text-slate-300">
          <span className="text-gray-400">E-Way Bill:</span> {booking.eway_bill_no}
          {booking.eway_expiry_date && <> | Expiry: {new Date(booking.eway_expiry_date).toLocaleDateString('en-IN')}</>}
        </div>
      )}

      <div className="flex items-center justify-center gap-2 text-xs">
        <span className="text-gray-500 dark:text-slate-400">Payment:</span>
        <StatusBadge status={booking.paid ? 'Paid' : 'Pending'} variant={booking.paid ? 'emerald' : 'amber'} />
        {booking.paid && booking.paid_by && (
          <span className="text-gray-400">(by {booking.paid_by === 'consignee' ? 'Consignee' : 'Consignor'})</span>
        )}
      </div>

      <div className="flex justify-center gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
        <button onClick={async () => {
          const settings = await api.companySettings.get().catch(() => ({}));
          const bankInfo = api.companySettings.mapToBankInfo(settings);
          const company = {
            name: settings.company_name || 'Planet Transport Pvt Ltd.',
            regdOffice: settings.company_address || 'Tengpora, Bypass Batamaloo, Srinagar, J&K',
            phone: settings.company_phone || '9419428505, 9906661400',
            gstin: settings.company_gstin || '01AAOCP0974B1ZQ',
          };
          printLRR(booking, company, bankInfo);
        }} className={btnPrimaryCls}>
          <Printer size={15} /> Print LRR
        </button>
        <button
          onClick={async () => {
            const settings = await api.companySettings.get().catch(() => ({}));
            const bankInfo = api.companySettings.mapToBankInfo(settings);
            const company = {
              name: settings.company_name || 'Planet Transport Pvt Ltd.',
              regdOffice: settings.company_address || 'Tengpora, Bypass Batamaloo, Srinagar, J&K',
              phone: settings.company_phone || '9419428505, 9906661400',
              gstin: settings.company_gstin || '01AAOCP0974B1ZQ',
            };
            printInvoice(booking, company, bankInfo);
          }}
          className="btn-press inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-emerald-600/20"
        >
          <Printer size={15} /> Print Invoice
        </button>
      </div>
    </div>
  );
}
