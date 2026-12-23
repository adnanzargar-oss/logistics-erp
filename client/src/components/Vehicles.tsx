import { useEffect, useState } from 'react';
import { api } from '../api';
import { Vehicle } from '../types';
import { Plus, Edit2, Trash2, Truck } from 'lucide-react';
import Modal from './Modal';
import {
  PageHeader,
  StatusBadge,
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

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<Vehicle>({
    reg_number: '',
    type: 'Truck',
    model: '',
    year: undefined,
    chassis_number: '',
    fuel_type: 'Diesel',
    capacity_kg: undefined,
    insurance_expiry: '',
    permit_expiry: '',
    fitness_expiry: '',
  });

  const load = () => api.vehicles.list().then(setVehicles);

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEdit(null);
    setForm({
      reg_number: '',
      type: 'Truck',
      model: '',
      year: undefined,
      chassis_number: '',
      fuel_type: 'Diesel',
      capacity_kg: undefined,
      insurance_expiry: '',
      permit_expiry: '',
      fitness_expiry: '',
    });
    setModal(true);
  };
  const openEdit = (v: Vehicle) => {
    setEdit(v);
    setForm(v);
    setModal(true);
  };

  const save = async () => {
    if (edit?.id) await api.vehicles.update(edit.id, form);
    else await api.vehicles.create(form);
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this vehicle?')) {
      await api.vehicles.delete(id);
      load();
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Truck}
        title="Vehicles"
        subtitle="Manage vehicle fleet registrations, capacities, and expiries"
        actions={
          <button onClick={openCreate} className={btnPrimaryCls}>
            <Plus size={15} /> Add Vehicle
          </button>
        }
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">Reg Number</th>
                <th className="text-left py-3 px-4 font-medium">Type</th>
                <th className="text-left py-3 px-4 font-medium">Model</th>
                <th className="text-left py-3 px-4 font-medium">Fuel</th>
                <th className="text-left py-3 px-4 font-medium">Capacity</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Insurance</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {vehicles.map((v) => (
                <tr key={v.id} className={tableRowCls}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                    {v.reg_number}
                  </td>
                  <td className="py-3 px-4 text-xs">{v.type}</td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400">{v.model || '-'}</td>
                  <td className="py-3 px-4 text-xs">{v.fuel_type}</td>
                  <td className="py-3 px-4 text-xs tabular-nums">{v.capacity_kg ? `${v.capacity_kg} kg` : '-'}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={v.status || 'Active'} />
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {v.insurance_expiry ? new Date(v.insurance_expiry).toLocaleDateString('en-IN') : '-'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => openEdit(v)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Edit2 size={14} className="text-gray-500 dark:text-slate-400" />
                      </button>
                      <button
                        onClick={() => remove(v.id!)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} className="text-rose-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {vehicles.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No vehicles added yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Vehicle' : 'Add Vehicle'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Registration Number *</label>
            <input
              value={form.reg_number}
              onChange={(e) => setForm({ ...form, reg_number: e.target.value })}
              className={inputCls}
              placeholder="e.g., KL-01-AB-1234"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={selectCls}>
              <option>Truck</option>
              <option>Trailer</option>
              <option>Container</option>
              <option>Van</option>
              <option>Tanker</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Model</label>
            <input value={form.model || ''} onChange={(e) => setForm({ ...form, model: e.target.value })} className={inputCls} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Year</label>
            <input
              type="number"
              value={form.year || ''}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) || undefined })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Chassis Number</label>
            <input
              value={form.chassis_number || ''}
              onChange={(e) => setForm({ ...form, chassis_number: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Fuel Type</label>
            <select value={form.fuel_type} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })} className={selectCls}>
              <option>Diesel</option>
              <option>Petrol</option>
              <option>Electric</option>
              <option>CNG</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Capacity (kg)</label>
            <input
              type="number"
              value={form.capacity_kg || ''}
              onChange={(e) => setForm({ ...form, capacity_kg: Number(e.target.value) || undefined })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Status</label>
            <select
              value={form.status || 'Active'}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={selectCls}
            >
              <option>Active</option>
              <option>Inactive</option>
              <option>Under Maintenance</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Insurance Expiry</label>
            <input
              type="date"
              value={form.insurance_expiry || ''}
              onChange={(e) => setForm({ ...form, insurance_expiry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Permit Expiry</label>
            <input
              type="date"
              value={form.permit_expiry || ''}
              onChange={(e) => setForm({ ...form, permit_expiry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Fitness Expiry</label>
            <input
              type="date"
              value={form.fitness_expiry || ''}
              onChange={(e) => setForm({ ...form, fitness_expiry: e.target.value })}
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
