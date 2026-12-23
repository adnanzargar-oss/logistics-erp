import { useEffect, useState } from 'react';
import { api, getHeaders } from '../api';
import { Truck, User, Phone, Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import {
  PageHeader,
  StatTile,
  StatusBadge,
  SearchInput,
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

const VEHICLE_TYPES = ['Truck', 'Trailer', 'Container', 'Van', 'Tanker', 'Mini Truck', 'Container Truck'];

interface FleetVehicle {
  id: number;
  reg_number: string;
  type: string;
  model?: string;
  year?: number;
  chassis_number?: string;
  fuel_type?: string;
  capacity_kg?: number;
  status: string;
  insurance_expiry?: string;
  permit_expiry?: string;
  fitness_expiry?: string;
  driver_id?: number | null;
  driver_name?: string | null;
  driver_phone?: string | null;
  driver_email?: string | null;
  driver_license?: string | null;
  driver_license_expiry?: string | null;
  driver_emergency_contact?: string | null;
  driver_emergency_phone?: string | null;
  driver_address?: string | null;
  driver_status?: string | null;
}

export default function Fleet() {
  const [fleet, setFleet] = useState<FleetVehicle[]>([]);
  const [searchText, setSearchText] = useState('');
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<FleetVehicle | null>(null);
  const [form, setForm] = useState<any>({
    reg_number: '',
    type: 'Truck',
    model: '',
    year: '',
    chassis_number: '',
    fuel_type: 'Diesel',
    capacity_kg: '',
    insurance_expiry: '',
    permit_expiry: '',
    fitness_expiry: '',
    status: 'Active',
    driver_name: '',
    driver_phone: '',
    driver_email: '',
    driver_license: '',
    driver_license_expiry: '',
    driver_emergency_contact: '',
    driver_emergency_phone: '',
    driver_address: '',
    driver_status: 'Active',
  });

  const load = () =>
    fetch('/api/fleet', { headers: getHeaders() })
      .then((r) => r.json())
      .then(setFleet);

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEdit(null);
    setForm({
      reg_number: '',
      type: 'Truck',
      model: '',
      year: '',
      chassis_number: '',
      fuel_type: 'Diesel',
      capacity_kg: '',
      insurance_expiry: '',
      permit_expiry: '',
      fitness_expiry: '',
      status: 'Active',
      driver_name: '',
      driver_phone: '',
      driver_email: '',
      driver_license: '',
      driver_license_expiry: '',
      driver_emergency_contact: '',
      driver_emergency_phone: '',
      driver_address: '',
      driver_status: 'Active',
    });
    setModal(true);
  };

  const openEdit = (v: FleetVehicle) => {
    setEdit(v);
    setForm({
      reg_number: v.reg_number,
      type: v.type,
      model: v.model || '',
      year: v.year || '',
      chassis_number: v.chassis_number || '',
      fuel_type: v.fuel_type || 'Diesel',
      capacity_kg: v.capacity_kg || '',
      insurance_expiry: v.insurance_expiry || '',
      permit_expiry: v.permit_expiry || '',
      fitness_expiry: v.fitness_expiry || '',
      status: v.status || 'Active',
      driver_id: v.driver_id || null,
      driver_name: v.driver_name || '',
      driver_phone: v.driver_phone || '',
      driver_email: v.driver_email || '',
      driver_license: v.driver_license || '',
      driver_license_expiry: v.driver_license_expiry || '',
      driver_emergency_contact: v.driver_emergency_contact || '',
      driver_emergency_phone: v.driver_emergency_phone || '',
      driver_address: v.driver_address || '',
      driver_status: v.driver_status || 'Active',
    });
    setModal(true);
  };

  const save = async () => {
    if (edit?.id) {
      await fetch(`/api/fleet/${edit.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(form),
      });
    } else {
      const v = await api.vehicles.create(form);
      if (form.driver_name) {
        await api.drivers.create({ ...form, vehicle_id: v.id, name: form.driver_name });
      }
    }
    setModal(false);
    load();
  };

  const remove = async (id: number, driverId?: number | null) => {
    if (!confirm('Delete this vehicle?')) return;
    if (driverId) await api.drivers.delete(driverId);
    await api.vehicles.delete(id);
    load();
  };

  const filteredFleet = fleet.filter((v) => {
    const q = searchText.toLowerCase();
    return (
      !q ||
      v.reg_number.toLowerCase().includes(q) ||
      v.driver_name?.toLowerCase().includes(q) ||
      v.driver_phone?.includes(q) ||
      v.type?.toLowerCase().includes(q) ||
      v.model?.toLowerCase().includes(q)
    );
  });

  const activeCount = fleet.filter((v) => v.status === 'Active').length;
  const assignedDrivers = fleet.filter((v) => !!v.driver_name).length;

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Truck}
        title="Fleet"
        subtitle="Manage vehicles, driver assignments, and compliance expiries"
        actions={
          <button onClick={openCreate} className={btnPrimaryCls}>
            <Plus size={15} /> Add Vehicle
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatTile label="Total Vehicles" value={fleet.length} icon={Truck} />
        <StatTile
          label="Active Vehicles"
          value={activeCount}
          icon={CheckCircle2}
          iconBg="bg-emerald-50 dark:bg-emerald-950/70"
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatTile
          label="Assigned Drivers"
          value={assignedDrivers}
          icon={User}
          iconBg="bg-violet-50 dark:bg-violet-950/70"
          iconColor="text-violet-600 dark:text-violet-400"
        />
      </div>

      <SearchInput
        value={searchText}
        onChange={setSearchText}
        placeholder="Search by registration, driver name, phone, type..."
        className="max-w-md"
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                <th className="text-left py-3 px-4 font-medium">Type / Model</th>
                <th className="text-left py-3 px-4 font-medium">Driver</th>
                <th className="text-left py-3 px-4 font-medium">License</th>
                <th className="text-left py-3 px-4 font-medium">Contact</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {filteredFleet.map((v) => (
                <tr key={v.id} className={tableRowCls}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 flex items-center justify-center shrink-0">
                        <Truck size={15} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <p className="font-mono font-semibold text-gray-900 dark:text-slate-100 text-xs sm:text-sm">
                          {v.reg_number}
                        </p>
                        <p className="text-[11px] text-gray-400 dark:text-slate-500">
                          {v.fuel_type} &middot; {v.capacity_kg ? `${v.capacity_kg} kg` : '-'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300">
                    <p className="font-medium">{v.type}</p>
                    {v.model && (
                      <p className="text-[11px] text-gray-400">
                        {v.model}
                        {v.year ? ` (${v.year})` : ''}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {v.driver_name ? (
                      <div className="flex items-center gap-1.5">
                        <User size={13} className="text-gray-400 shrink-0" />
                        <span className="text-xs font-medium text-gray-800 dark:text-slate-200">{v.driver_name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300">
                    {v.driver_license ? <p className="font-mono">{v.driver_license}</p> : '-'}
                    {v.driver_license_expiry && (
                      <p className="text-[11px] text-gray-400 tabular-nums">
                        Exp: {new Date(v.driver_license_expiry).toLocaleDateString('en-IN')}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300">
                    {v.driver_phone ? (
                      <p className="flex items-center gap-1 tabular-nums">
                        <Phone size={11} className="text-gray-400" />
                        {v.driver_phone}
                      </p>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={v.status} />
                      {v.driver_name && (
                        <StatusBadge
                          status={`D: ${v.driver_status || 'Active'}`}
                          variant={v.driver_status === 'Active' ? 'blue' : 'slate'}
                        />
                      )}
                    </div>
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
                        onClick={() => remove(v.id, v.driver_id)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} className="text-rose-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFleet.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                    No vehicles found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Vehicle & Driver' : 'Add Vehicle & Driver'} wide>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="col-span-2">
            <h3 className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Truck size={14} /> Vehicle Details
            </h3>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Reg Number *</label>
            <input
              value={form.reg_number}
              onChange={(e) => setForm({ ...form, reg_number: e.target.value.toUpperCase() })}
              className={inputCls}
              placeholder="e.g., JK01AC-1234"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={selectCls}>
              {VEHICLE_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Model</label>
            <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className={inputCls} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Year</label>
            <input
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Chassis Number</label>
            <input
              value={form.chassis_number}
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
              value={form.capacity_kg}
              onChange={(e) => setForm({ ...form, capacity_kg: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Vehicle Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={selectCls}>
              <option>Active</option>
              <option>Inactive</option>
              <option>Under Maintenance</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Insurance Expiry</label>
            <input
              type="date"
              value={form.insurance_expiry}
              onChange={(e) => setForm({ ...form, insurance_expiry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Permit Expiry</label>
            <input
              type="date"
              value={form.permit_expiry}
              onChange={(e) => setForm({ ...form, permit_expiry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Fitness Expiry</label>
            <input
              type="date"
              value={form.fitness_expiry}
              onChange={(e) => setForm({ ...form, fitness_expiry: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="col-span-2 mt-2 pt-3 border-t border-gray-100 dark:border-slate-800">
            <h3 className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <User size={14} /> Driver Details
            </h3>
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Driver Name</label>
            <input
              value={form.driver_name}
              onChange={(e) => setForm({ ...form, driver_name: e.target.value })}
              className={inputCls}
              placeholder="Leave empty if no driver assigned"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Phone</label>
            <input
              value={form.driver_phone}
              onChange={(e) => setForm({ ...form, driver_phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Email</label>
            <input
              type="email"
              value={form.driver_email}
              onChange={(e) => setForm({ ...form, driver_email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>License Number</label>
            <input
              value={form.driver_license}
              onChange={(e) => setForm({ ...form, driver_license: e.target.value.toUpperCase() })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>License Expiry</label>
            <input
              type="date"
              value={form.driver_license_expiry}
              onChange={(e) => setForm({ ...form, driver_license_expiry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Emergency Contact</label>
            <input
              value={form.driver_emergency_contact}
              onChange={(e) => setForm({ ...form, driver_emergency_contact: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelCls}>Emergency Phone</label>
            <input
              value={form.driver_emergency_phone}
              onChange={(e) => setForm({ ...form, driver_emergency_phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Driver Status</label>
            <select
              value={form.driver_status}
              onChange={(e) => setForm({ ...form, driver_status: e.target.value })}
              className={selectCls}
            >
              <option>Active</option>
              <option>Inactive</option>
              <option>Suspended</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Driver Address</label>
            <textarea
              value={form.driver_address}
              onChange={(e) => setForm({ ...form, driver_address: e.target.value })}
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
