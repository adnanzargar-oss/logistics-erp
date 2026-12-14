import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { DeliveryPerson } from '../types';
import { User, Plus, Edit2, Trash2 } from 'lucide-react';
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

export default function DeliveryPersons() {
  const [persons, setPersons] = useState<DeliveryPerson[]>([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<DeliveryPerson>({ name: '', phone: '', vehicle_number: '' });

  const load = useCallback(() => {
    api.deliveryPersons.list().then(setPersons);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditId(null);
    setForm({ name: '', phone: '', vehicle_number: '' });
    setModal(true);
  };
  const openEdit = (p: DeliveryPerson) => {
    setEditId(p.id ?? null);
    setForm({ ...p });
    setModal(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      alert('Name is required');
      return;
    }
    if (editId) await api.deliveryPersons.update(editId, form);
    else await api.deliveryPersons.create(form);
    setModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (confirm('Delete this delivery person?')) {
      await api.deliveryPersons.delete(id);
      load();
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={User}
        title="Delivery Persons"
        subtitle="Manage last-mile delivery personnel and assigned vehicles"
        actions={
          <button onClick={openCreate} className={btnPrimaryCls}>
            <Plus size={15} /> Add Person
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
                <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {persons.map((p) => (
                <tr key={p.id} className={tableRowCls}>
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-slate-100">{p.name}</td>
                  <td className="py-3 px-4 text-xs tabular-nums">{p.phone || '-'}</td>
                  <td className="py-3 px-4 text-xs font-mono">{p.vehicle_number || '-'}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={p.status || 'Active'} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Edit2 size={14} className="text-gray-500 dark:text-slate-400" />
                      </button>
                      <button
                        onClick={() => remove(p.id!)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} className="text-rose-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {persons.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No delivery persons added yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Edit Delivery Person' : 'Add Delivery Person'}>
        <div className="space-y-3.5">
          <div>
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
            <label className={labelCls}>Vehicle Number</label>
            <input
              value={form.vehicle_number || ''}
              onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setModal(false)} className={btnSecondaryCls}>
              Cancel
            </button>
            <button onClick={save} className={btnPrimaryCls}>
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
