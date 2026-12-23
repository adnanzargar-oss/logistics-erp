import { useEffect, useState } from 'react';
import { api } from '../api';
import { FuelEntry, Vehicle } from '../types';
import { Plus, Trash2, Fuel, IndianRupee, TrendingUp, Droplets } from 'lucide-react';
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

export default function FuelTracking() {
  const [entries, setEntries] = useState<FuelEntry[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<FuelEntry>({
    vehicle_id: 0,
    fuel_date: new Date().toISOString().slice(0, 10),
    quantity_ltr: 0,
    cost_per_ltr: 0,
    total_cost: 0,
    odometer_km: undefined,
    station_name: '',
    payment_type: 'Cash',
    paid_by: 'Company',
    notes: '',
  });

  const load = () => Promise.all([api.fuel.list().then(setEntries), api.vehicles.list().then(setVehicles)]);

  useEffect(() => {
    load();
  }, []);

  const calcTotal = (q: number, c: number) => q * c;

  const save = async () => {
    await api.fuel.create({ ...form, total_cost: calcTotal(form.quantity_ltr, form.cost_per_ltr) });
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this fuel entry?')) {
      await api.fuel.delete(id);
      load();
    }
  };

  const totalLiters = entries.reduce((s, e) => s + e.quantity_ltr, 0);
  const totalCost = entries.reduce((s, e) => s + e.total_cost, 0);
  const avgCost = totalLiters > 0 ? totalCost / totalLiters : 0;

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Fuel}
        title="Fuel Tracking"
        subtitle="Log diesel/petrol refills, odometer readings, and fleet fuel spend"
        actions={
          <button
            onClick={() => {
              setForm({
                vehicle_id: 0,
                fuel_date: new Date().toISOString().slice(0, 10),
                quantity_ltr: 0,
                cost_per_ltr: 0,
                total_cost: 0,
                odometer_km: undefined,
                station_name: '',
                payment_type: 'Cash',
                paid_by: 'Company',
                notes: '',
              });
              setModal(true);
            }}
            className={btnPrimaryCls}
          >
            <Plus size={15} /> Add Fuel Entry
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatTile label="Total Entries" value={entries.length} icon={Fuel} />
        <StatTile
          label="Total Liters"
          value={`${totalLiters.toFixed(1)} L`}
          icon={Droplets}
          iconBg="bg-teal-50 dark:bg-teal-950/70"
          iconColor="text-teal-600 dark:text-teal-400"
        />
        <StatTile
          label="Total Cost"
          value={`₹${totalCost.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          iconBg="bg-rose-50 dark:bg-rose-950/70"
          iconColor="text-rose-600 dark:text-rose-400"
        />
        <StatTile
          label="Avg Cost / Ltr"
          value={`₹${avgCost.toFixed(2)}`}
          icon={TrendingUp}
          iconBg="bg-amber-50 dark:bg-amber-950/70"
          iconColor="text-amber-600 dark:text-amber-400"
        />
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">Date</th>
                <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                <th className="text-right py-3 px-4 font-medium">Liters</th>
                <th className="text-right py-3 px-4 font-medium">Cost/Ltr</th>
                <th className="text-right py-3 px-4 font-medium">Total Cost</th>
                <th className="text-left py-3 px-4 font-medium">Odometer</th>
                <th className="text-left py-3 px-4 font-medium">Station</th>
                <th className="text-left py-3 px-4 font-medium">Paid By</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {entries.map((e) => (
                <tr key={e.id} className={tableRowCls}>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {new Date(e.fuel_date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                    {e.vehicle_reg || `#${e.vehicle_id}`}
                  </td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">{e.quantity_ltr} L</td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">₹{e.cost_per_ltr}</td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                    ₹{e.total_cost.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {e.odometer_km ? `${e.odometer_km.toLocaleString('en-IN')} km` : '-'}
                  </td>
                  <td className="py-3 px-4 text-xs">{e.station_name || '-'}</td>
                  <td className="py-3 px-4 text-xs">{e.paid_by}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => remove(e.id!)}
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} className="text-rose-500" />
                    </button>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No fuel entries yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Add Fuel Entry">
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
            <label className={labelCls}>Date *</label>
            <input
              type="date"
              value={form.fuel_date}
              onChange={(e) => setForm({ ...form, fuel_date: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Quantity (Ltr) *</label>
            <input
              type="number"
              step="0.01"
              value={form.quantity_ltr || ''}
              onChange={(e) => {
                const q = Number(e.target.value);
                setForm({ ...form, quantity_ltr: q, total_cost: calcTotal(q, form.cost_per_ltr) });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Cost/Ltr *</label>
            <input
              type="number"
              step="0.01"
              value={form.cost_per_ltr || ''}
              onChange={(e) => {
                const c = Number(e.target.value);
                setForm({ ...form, cost_per_ltr: c, total_cost: calcTotal(form.quantity_ltr, c) });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Total Cost</label>
            <input type="number" value={form.total_cost || ''} className={`${inputCls} bg-gray-50 dark:bg-slate-800`} readOnly />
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
          <div className="col-span-2">
            <label className={labelCls}>Station Name</label>
            <input
              value={form.station_name || ''}
              onChange={(e) => setForm({ ...form, station_name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Payment Type</label>
            <select
              value={form.payment_type}
              onChange={(e) => setForm({ ...form, payment_type: e.target.value })}
              className={selectCls}
            >
              <option>Cash</option>
              <option>Credit Card</option>
              <option>Fuel Card</option>
              <option>UPI</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Paid By</label>
            <select
              value={form.paid_by}
              onChange={(e) => setForm({ ...form, paid_by: e.target.value })}
              className={selectCls}
            >
              <option>Company</option>
              <option>Driver</option>
              <option>Employee</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea
              value={form.notes || ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={inputCls}
              rows={2}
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
