import { useEffect, useState } from 'react';
import { api } from '../api';
import { MaintenanceRecord, Vehicle } from '../types';
import { Plus, Trash2, Wrench, AlertTriangle, IndianRupee } from 'lucide-react';
import Modal from './Modal';
import {
  PageHeader,
  StatTile,
  btnPrimaryCls,
  btnSecondaryCls,
  cardCls,
  inputCls,
  selectCls,
  labelCls,
  tableHeadRowCls,
  tableBodyCls,
  tableRowCls,
} from './ui';

export default function Maintenance() {
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [upcoming, setUpcoming] = useState<MaintenanceRecord[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<MaintenanceRecord>({
    vehicle_id: 0,
    service_date: new Date().toISOString().slice(0, 10),
    service_type: 'General',
    description: '',
    odometer_km: undefined,
    labor_cost: 0,
    parts_cost: 0,
    tax_amount: 0,
    total_cost: 0,
    provider_name: '',
    next_service_date: '',
    next_service_km: undefined,
  });

  const load = () =>
    Promise.all([
      api.maintenance.list().then(setRecords),
      api.maintenance.upcoming().then(setUpcoming),
      api.vehicles.list().then(setVehicles),
    ]);

  useEffect(() => {
    load();
  }, []);

  const calcTotal = (labor: number, parts: number, tax: number) => labor + parts + tax;

  const save = async () => {
    await api.maintenance.create({
      ...form,
      total_cost: calcTotal(form.labor_cost || 0, form.parts_cost || 0, form.tax_amount || 0),
    });
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this maintenance record?')) {
      await api.maintenance.delete(id);
      load();
    }
  };

  const totalSpent = records.reduce((s, r) => s + (r.total_cost || 0), 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Wrench}
        title="Fleet Maintenance"
        subtitle="Track service history, repair costs, and upcoming service schedules"
        actions={
          <button
            onClick={() => {
              setForm({
                vehicle_id: 0,
                service_date: new Date().toISOString().slice(0, 10),
                service_type: 'General',
                description: '',
                odometer_km: undefined,
                labor_cost: 0,
                parts_cost: 0,
                tax_amount: 0,
                total_cost: 0,
                provider_name: '',
                next_service_date: '',
                next_service_km: undefined,
              });
              setModal(true);
            }}
            className={btnPrimaryCls}
          >
            <Plus size={15} /> Add Service Record
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatTile label="Service Records" value={records.length} icon={Wrench} />
        <StatTile
          label="Total Maintenance Cost"
          value={`₹${totalSpent.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          iconBg="bg-rose-50 dark:bg-rose-950/70"
          iconColor="text-rose-600 dark:text-rose-400"
        />
        <StatTile
          label="Upcoming Services"
          value={upcoming.length}
          icon={AlertTriangle}
          iconBg="bg-amber-50 dark:bg-amber-950/70"
          iconColor="text-amber-600 dark:text-amber-400"
        />
      </div>

      {upcoming.length > 0 && (
        <div className="bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold text-xs mb-2.5">
            <AlertTriangle size={15} /> Upcoming Maintenance ({upcoming.length})
          </div>
          <div className="flex gap-2.5 overflow-x-auto scrollbar-hide">
            {upcoming.slice(0, 5).map((m) => (
              <div
                key={m.id}
                className="bg-white dark:bg-slate-900 rounded-xl px-3 py-2 text-xs border border-amber-200/70 dark:border-amber-800/50 whitespace-nowrap shadow-sm"
              >
                <span className="font-mono font-semibold text-gray-900 dark:text-slate-100">{m.vehicle_reg}</span>
                <span className="text-gray-400 mx-1.5">&bull;</span>
                <span className="text-gray-600 dark:text-slate-300 tabular-nums">
                  {m.next_service_date ? new Date(m.next_service_date).toLocaleDateString('en-IN') : 'N/A'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">Date</th>
                <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                <th className="text-left py-3 px-4 font-medium">Service Type</th>
                <th className="text-left py-3 px-4 font-medium">Odometer</th>
                <th className="text-right py-3 px-4 font-medium">Labor</th>
                <th className="text-right py-3 px-4 font-medium">Parts</th>
                <th className="text-right py-3 px-4 font-medium">Total</th>
                <th className="text-left py-3 px-4 font-medium">Provider</th>
                <th className="text-left py-3 px-4 font-medium">Next Service</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {records.map((r) => (
                <tr key={r.id} className={tableRowCls}>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {new Date(r.service_date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                    {r.vehicle_reg || `#${r.vehicle_id}`}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium">{r.service_type}</td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {r.odometer_km ? `${r.odometer_km.toLocaleString('en-IN')} km` : '-'}
                  </td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">₹{(r.labor_cost || 0).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">₹{(r.parts_cost || 0).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                    ₹{(r.total_cost || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-xs">{r.provider_name || '-'}</td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {r.next_service_date ? new Date(r.next_service_date).toLocaleDateString('en-IN') : '-'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => remove(r.id!)}
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} className="text-rose-500" />
                    </button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No maintenance records yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Add Service Record" wide>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="col-span-2">
            <label className={labelCls}>Vehicle *</label>
            <select
              value={form.vehicle_id || ''}
              onChange={(e) => setForm({ ...form, vehicle_id: Number(e.target.value) })}
              className={selectCls}
            >
              <option value="">Select vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id!}>
                  {v.reg_number}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Service Date *</label>
            <input
              type="date"
              value={form.service_date}
              onChange={(e) => setForm({ ...form, service_date: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Service Type *</label>
            <select
              value={form.service_type}
              onChange={(e) => setForm({ ...form, service_type: e.target.value })}
              className={selectCls}
            >
              <option>General</option>
              <option>Oil Change</option>
              <option>Engine</option>
              <option>Brake</option>
              <option>Tire</option>
              <option>AC Service</option>
              <option>Air Filter</option>
              <option>Battery</option>
              <option>Other</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
              rows={2}
            />
          </div>
          <div>
            <label className={labelCls}>Odometer (km)</label>
            <input
              type="number"
              value={form.odometer_km || ''}
              onChange={(e) => setForm({ ...form, odometer_km: Number(e.target.value) || undefined })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Provider Name</label>
            <input
              value={form.provider_name || ''}
              onChange={(e) => setForm({ ...form, provider_name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Labor Cost</label>
            <input
              type="number"
              value={form.labor_cost || ''}
              onChange={(e) => {
                const v = Number(e.target.value);
                setForm({ ...form, labor_cost: v, total_cost: calcTotal(v, form.parts_cost || 0, form.tax_amount || 0) });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Parts Cost</label>
            <input
              type="number"
              value={form.parts_cost || ''}
              onChange={(e) => {
                const v = Number(e.target.value);
                setForm({ ...form, parts_cost: v, total_cost: calcTotal(form.labor_cost || 0, v, form.tax_amount || 0) });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tax Amount</label>
            <input
              type="number"
              value={form.tax_amount || ''}
              onChange={(e) => {
                const v = Number(e.target.value);
                setForm({ ...form, tax_amount: v, total_cost: calcTotal(form.labor_cost || 0, form.parts_cost || 0, v) });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Total Cost</label>
            <input type="number" value={form.total_cost || ''} className={`${inputCls} bg-gray-50 dark:bg-slate-800`} readOnly />
          </div>
          <div>
            <label className={labelCls}>Next Service Date</label>
            <input
              type="date"
              value={form.next_service_date || ''}
              onChange={(e) => setForm({ ...form, next_service_date: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Next Service (km)</label>
            <input
              type="number"
              value={form.next_service_km || ''}
              onChange={(e) => setForm({ ...form, next_service_km: Number(e.target.value) || undefined })}
              className={inputCls}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2.5 mt-5 pt-4 border-t border-gray-100 dark:border-slate-800">
          <button onClick={() => setModal(false)} className={btnSecondaryCls}>
            Cancel
          </button>
          <button onClick={save} className={btnPrimaryCls}>
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}
