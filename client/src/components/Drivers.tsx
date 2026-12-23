import { useEffect, useState } from 'react';
import { api } from '../api';
import { Driver } from '../types';
import { Plus, Edit2, Trash2, Users } from 'lucide-react';
import Modal from './Modal';
import {
  PageHeader,
  StatusBadge,
  btnPrimaryCls,
  btnSecondaryCls,
  cardCls,
  inputCls,
  labelCls,
  tableHeadRowCls,
  tableBodyCls,
  tableRowCls,
} from './ui';

export default function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<Driver | null>(null);
  const [form, setForm] = useState<Driver>({
    name: '',
    phone: '',
    email: '',
    license_number: '',
    license_expiry: '',
    emergency_contact: '',
    emergency_phone: '',
    address: '',
  });

  const load = () => api.drivers.list().then(setDrivers);

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEdit(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      license_number: '',
      license_expiry: '',
      emergency_contact: '',
      emergency_phone: '',
      address: '',
    });
    setModal(true);
  };
  const openEdit = (d: Driver) => {
    setEdit(d);
    setForm(d);
    setModal(true);
  };

  const save = async () => {
    if (edit?.id) await api.drivers.update(edit.id, form);
    else await api.drivers.create(form);
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this driver?')) {
      await api.drivers.delete(id);
      load();
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Users}
        title="Drivers"
        subtitle="Manage driver profiles, license expiries, and vehicle assignments"
        actions={
          <button onClick={openCreate} className={btnPrimaryCls}>
            <Plus size={15} /> Add Driver
          </button>
        }
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">Name</th>
                <th className="text-left py-3 px-4 font-medium">Phone</th>
                <th className="text-left py-3 px-4 font-medium">License</th>
                <th className="text-left py-3 px-4 font-medium">License Expiry</th>
                <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {drivers.map((d) => (
                <tr key={d.id} className={tableRowCls}>
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-slate-100">{d.name}</td>
                  <td className="py-3 px-4 text-xs tabular-nums">{d.phone || '-'}</td>
                  <td className="py-3 px-4 font-mono text-xs">{d.license_number || '-'}</td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                    {d.license_expiry ? new Date(d.license_expiry).toLocaleDateString('en-IN') : '-'}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400">{d.vehicle_reg || 'Unassigned'}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={d.status || 'Active'} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => openEdit(d)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Edit2 size={14} className="text-gray-500 dark:text-slate-400" />
                      </button>
                      <button
                        onClick={() => remove(d.id!)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} className="text-rose-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {drivers.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No drivers added yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Driver' : 'Add Driver'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="col-span-2">
            <label className={labelCls}>Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>License Number</label>
            <input
              value={form.license_number || ''}
              onChange={(e) => setForm({ ...form, license_number: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>License Expiry</label>
            <input
              type="date"
              value={form.license_expiry || ''}
              onChange={(e) => setForm({ ...form, license_expiry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Emergency Contact</label>
            <input
              value={form.emergency_contact || ''}
              onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Emergency Phone</label>
            <input
              value={form.emergency_phone || ''}
              onChange={(e) => setForm({ ...form, emergency_phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Address</label>
            <textarea
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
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
