import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { Booking, Vehicle, Driver, Loading, Warehouse } from '../types';
import { PackageCheck, Plus, Trash2, Printer, Eye, Truck, History, Package } from 'lucide-react';
import Modal from './Modal';
import { printLoadSheet } from './PrintLoadSheet';
import { consumeDetailId } from '../hooks/useNavigate';
import {
  PageHeader,
  StatTile,
  StatusBadge,
  FilterTabs,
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

export default function Loadings({ tabs, actions }: { tabs?: string[] | null; actions?: string[] | null }) {
  const canCreate = !actions || actions.includes('create');
  const canDelete = !actions || actions.includes('delete');
  const allowedTabs = tabs ? (['new', 'transit', 'history'] as const).filter((t) => tabs.includes(t)) : (['new', 'transit', 'history'] as const);
  const defaultTab = allowedTabs[0] || 'new';
  const [loadings, setLoadings] = useState<Loading[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [availableLRs, setAvailableLRs] = useState<Booking[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [selectedVehicle, setSelectedVehicle] = useState<number | ''>('');
  const [fromWarehouse, setFromWarehouse] = useState<number | ''>('');
  const [toWarehouse, setToWarehouse] = useState<number | ''>('');
  const [selectedDriver, setSelectedDriver] = useState<number | ''>('');
  const [selectedLRs, setSelectedLRs] = useState<number[]>([]);
  const [loadingDate, setLoadingDate] = useState(new Date().toISOString().slice(0, 10));
  const [detail, setDetail] = useState<any>(null);

  const [tab, setTab] = useState<'new' | 'transit' | 'history'>(defaultTab);
  const [lrSearch, setLrSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'vehicle' | 'driver' | 'date'>('all');
  const [filterVehicle, setFilterVehicle] = useState<string>('');
  const [filterDriver, setFilterDriver] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [reviewOpen, setReviewOpen] = useState(false);

  const reviewLRs = availableLRs.filter((b) => selectedLRs.includes(b.id!));
  const transitLoadings = loadings.filter((l) => (l.bookings || []).some((b: any) => !b.received));
  const historyLoadings = loadings.filter((l) => (l.bookings || []).length > 0 && (l.bookings || []).every((b: any) => b.received));

  const filteredHistoryLoadings = historyLoadings.filter((l) => {
    if (filterMode === 'vehicle' && filterVehicle) return (l.vehicle_reg || '').toLowerCase().includes(filterVehicle.toLowerCase());
    if (filterMode === 'driver' && filterDriver) return (l.driver_name || '').toLowerCase().includes(filterDriver.toLowerCase());
    if (filterMode === 'date' && filterDate) return l.loading_date === filterDate;
    return true;
  });

  const load = useCallback(() => {
    Promise.all([
      api.loadings.list().then(setLoadings),
      api.vehicles.list('Active').then(setVehicles),
      api.drivers.list('Active').then(setDrivers),
      api.warehouses.list().then(setWarehouses),
      api.bookings.list('Booked').then((all) => {
        const unloaded = all.filter((b: Booking) => b.loaded !== 1);
        const inProgress = all.filter((b: Booking) => b.status === 'In Progress' && b.loaded !== 1);
        setAvailableLRs([...unloaded, ...inProgress]);
      }),
    ]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const id = consumeDetailId();
    if (id) api.loadings.get(id).then(setDetail);
  }, []);

  useEffect(() => {
    if (selectedVehicle) {
      const v = vehicles.find((v) => v.id === selectedVehicle);
      if (v) {
        const assigned = drivers.find((d) => d.vehicle_id === v.id);
        if (assigned) setSelectedDriver(assigned.id ?? '');
      }
    }
  }, [selectedVehicle, vehicles, drivers]);

  const toggleLR = (id: number) => {
    setSelectedLRs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const saveLoading = async () => {
    if (!selectedVehicle) {
      alert('Please select a vehicle');
      return;
    }
    if (selectedLRs.length === 0) {
      alert('Please select at least one LR');
      return;
    }
    setReviewOpen(true);
  };

  const confirmLoading = async () => {
    const driverId = selectedDriver || undefined;
    try {
      await api.loadings.create({
        vehicle_id: selectedVehicle,
        driver_id: driverId,
        loading_date: loadingDate,
        booking_ids: selectedLRs,
        from_warehouse_id: fromWarehouse || undefined,
        to_warehouse_id: toWarehouse || undefined,
      });
      setReviewOpen(false);
      setSelectedLRs([]);
      setSelectedVehicle('');
      setSelectedDriver('');
      setFromWarehouse('');
      setToWarehouse('');
      setLrSearch('');
      load();
    } catch (e) {
      alert('Failed to create loading: ' + (e as Error).message);
    }
  };

  const remove = async (id: number) => {
    if (confirm('Unload this vehicle? The LRs will be available for loading again.')) {
      await api.loadings.delete(id);
      setTab('new');
      load();
    }
  };

  const confirmRemoveLR = (id: number) => {
    setSelectedLRs((prev) => prev.filter((x) => x !== id));
  };

  const totalBags = ((detail?.bookings || []) as Booking[]).reduce((s, b) => s + (b.num_bags ?? 0), 0);
  const totalWeight = ((detail?.bookings || []) as Booking[]).reduce((s, b) => s + (b.charged_weight ?? b.actual_weight ?? 0), 0);

  const tabItems = [
    ...(allowedTabs.includes('new') ? [{ id: 'new' as const, label: 'New Vehicle Loading' }] : []),
    ...(allowedTabs.includes('transit') ? [{ id: 'transit' as const, label: 'In Transit', count: transitLoadings.length }] : []),
    ...(allowedTabs.includes('history') ? [{ id: 'history' as const, label: 'History', count: historyLoadings.length }] : []),
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={PackageCheck}
        title="Loading"
        subtitle="Assign bookings to vehicles, generate load sheets, and track transit"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatTile label="Unloaded LRs Ready" value={availableLRs.length} icon={Package} />
        <StatTile
          label="In Transit"
          value={transitLoadings.length}
          icon={Truck}
          iconBg="bg-amber-50 dark:bg-amber-950/70"
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatTile
          label="Completed Loads"
          value={historyLoadings.length}
          icon={History}
          iconBg="bg-emerald-50 dark:bg-emerald-950/70"
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      <FilterTabs tabs={tabItems} active={tab} onChange={setTab} />

      {/* New Loading Form */}
      {tab === 'new' && (
        <div className={`${cardCls} p-5 space-y-5`}>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-slate-100 text-sm mb-3.5">New Vehicle Loading</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label className={labelCls}>Vehicle *</label>
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(Number(e.target.value) || '')}
                  className={selectCls}
                >
                  <option value="">Select vehicle</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id!}>
                      {v.reg_number} ({v.type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>From Warehouse</label>
                <select
                  value={fromWarehouse}
                  onChange={(e) => setFromWarehouse(Number(e.target.value) || '')}
                  className={selectCls}
                >
                  <option value="">Select warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id!}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>To Warehouse (Unloading)</label>
                <select
                  value={toWarehouse}
                  onChange={(e) => setToWarehouse(Number(e.target.value) || '')}
                  className={selectCls}
                >
                  <option value="">Select warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id!}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Driver (auto-assigned)</label>
                <select
                  value={selectedDriver}
                  onChange={(e) => setSelectedDriver(Number(e.target.value) || '')}
                  className={selectCls}
                >
                  <option value="">Select driver</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id!}>
                      {d.name} - {d.license_number || 'No license'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Loading Date</label>
                <input
                  type="date"
                  value={loadingDate}
                  onChange={(e) => setLoadingDate(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="flex items-end">
                {canCreate && (
                  <button onClick={saveLoading} className={`${btnPrimaryCls} w-full py-2.5`}>
                    <Plus size={16} /> Complete Loading
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Available LRs */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
              <label className="text-xs font-semibold text-gray-600 dark:text-slate-300">
                Select LR(s) to Load{' '}
                <span className="ml-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 tabular-nums">
                  {selectedLRs.length} selected
                </span>
              </label>
              <SearchInput
                value={lrSearch}
                onChange={setLrSearch}
                placeholder="Search LR number..."
                className="w-full sm:w-56 py-1.5"
              />
            </div>

            {availableLRs.length === 0 ? (
              <p className="text-xs text-gray-400 dark:text-slate-500 py-8 text-center border border-dashed border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50/50 dark:bg-slate-800/30">
                No unloaded LRs available. Create a booking first.
              </p>
            ) : (
              <div className="border border-gray-100 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className={tableHeadRowCls}>
                        <th className="text-left py-2.5 px-3 w-8"></th>
                        <th className="text-left py-2.5 px-3 font-medium">LR #</th>
                        <th className="text-left py-2.5 px-3 font-medium">Consignee</th>
                        <th className="text-left py-2.5 px-3 font-medium">Nags</th>
                        <th className="text-left py-2.5 px-3 font-medium">Weight</th>
                        <th className="text-left py-2.5 px-3 font-medium">From → To</th>
                        <th className="text-left py-2.5 px-3 font-medium">E-Way Bill</th>
                      </tr>
                    </thead>
                    <tbody className={tableBodyCls}>
                      {availableLRs
                        .filter((b) => !lrSearch || b.booking_no?.toLowerCase().includes(lrSearch.toLowerCase()))
                        .map((b) => {
                          const selected = selectedLRs.includes(b.id!);
                          return (
                            <tr
                              key={b.id}
                              onClick={() => toggleLR(b.id!)}
                              className={`cursor-pointer text-xs transition-colors ${
                                selected
                                  ? 'bg-indigo-50/70 dark:bg-indigo-950/40'
                                  : 'hover:bg-gray-50 dark:hover:bg-slate-800/60'
                              }`}
                            >
                              <td className="py-2.5 px-3">
                                <input type="checkbox" checked={selected} readOnly className="rounded accent-indigo-600" />
                              </td>
                              <td className="py-2.5 px-3 font-mono font-semibold text-gray-900 dark:text-slate-100">
                                {b.booking_no}
                              </td>
                              <td className="py-2.5 px-3 truncate max-w-[150px] text-gray-700 dark:text-slate-300">
                                {b.consignee_name || '-'}
                              </td>
                              <td className="py-2.5 px-3 tabular-nums">{b.num_bags ?? '-'}</td>
                              <td className="py-2.5 px-3 tabular-nums">
                                {b.actual_weight || b.charged_weight ? `${b.actual_weight ?? b.charged_weight} kg` : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-gray-500 dark:text-slate-400">
                                {b.from_location || '-'} → {b.to_location || '-'}
                              </td>
                              <td
                                className={`py-2.5 px-3 font-mono ${
                                  b.eway_bill_no ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-gray-300 dark:text-slate-600'
                                }`}
                              >
                                {b.eway_bill_no || '-'}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* In Transit */}
      {tab === 'transit' && (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-gray-100 dark:border-slate-800">
            <h2 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">
              In Transit ({transitLoadings.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={tableHeadRowCls}>
                  <th className="text-left py-3 px-4 font-medium">Loading #</th>
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                  <th className="text-left py-3 px-4 font-medium">Driver</th>
                  <th className="text-left py-3 px-4 font-medium">License</th>
                  <th className="text-left py-3 px-4 font-medium">LRs Loaded</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className={tableBodyCls}>
                {transitLoadings.map((l) => (
                  <tr key={l.id} className={tableRowCls}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                      {l.loading_no}
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                      {l.loading_date ? new Date(l.loading_date).toLocaleDateString('en-IN') : '-'}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800 dark:text-slate-200">{l.vehicle_reg || '-'}</td>
                    <td className="py-3 px-4 text-gray-700 dark:text-slate-300">{l.driver_name || '-'}</td>
                    <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400">{l.license_number || '-'}</td>
                    <td className="py-3 px-4 text-xs font-semibold tabular-nums">{l.item_count ?? 0}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status="In Transit" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => api.loadings.get(l.id!).then(setDetail)}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye size={14} className="text-gray-500 dark:text-slate-400" />
                        </button>
                        <button
                          onClick={() => api.loadings.get(l.id!).then((d) => printLoadSheet(d))}
                          className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors"
                          title="Print Load Sheet"
                        >
                          <Printer size={14} className="text-indigo-500 dark:text-indigo-400" />
                        </button>
                        {canDelete && (
                          <button
                            onClick={() => remove(l.id!)}
                            className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                            title="Unload"
                          >
                            <Trash2 size={14} className="text-rose-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {transitLoadings.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                      No loads in transit
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Loading History */}
      {tab === 'history' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <FilterTabs
              tabs={[
                { id: 'all' as const, label: 'All' },
                { id: 'vehicle' as const, label: 'By Vehicle' },
                { id: 'driver' as const, label: 'By Driver' },
                { id: 'date' as const, label: 'By Date' },
              ]}
              active={filterMode}
              onChange={(m) => {
                setFilterMode(m);
                setFilterVehicle('');
                setFilterDriver('');
                setFilterDate('');
              }}
            />
            {filterMode === 'vehicle' && (
              <select
                value={filterVehicle}
                onChange={(e) => setFilterVehicle(e.target.value)}
                className={`${selectCls} w-auto min-w-[180px]`}
              >
                <option value="">All Vehicles</option>
                {[...new Set(historyLoadings.map((l) => l.vehicle_reg).filter(Boolean))].map((v) => (
                  <option key={v} value={v!}>
                    {v}
                  </option>
                ))}
              </select>
            )}
            {filterMode === 'driver' && (
              <select
                value={filterDriver}
                onChange={(e) => setFilterDriver(e.target.value)}
                className={`${selectCls} w-auto min-w-[180px]`}
              >
                <option value="">All Drivers</option>
                {[...new Set(historyLoadings.map((l) => l.driver_name).filter(Boolean))].map((d) => (
                  <option key={d} value={d!}>
                    {d}
                  </option>
                ))}
              </select>
            )}
            {filterMode === 'date' && (
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className={`${inputCls} w-auto`}
              />
            )}
          </div>

          <div className={`${cardCls} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className={tableHeadRowCls}>
                    <th className="text-left py-3 px-4 font-medium">Loading #</th>
                    <th className="text-left py-3 px-4 font-medium">Date</th>
                    <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                    <th className="text-left py-3 px-4 font-medium">Driver</th>
                    <th className="text-left py-3 px-4 font-medium">License</th>
                    <th className="text-left py-3 px-4 font-medium">LRs Loaded</th>
                    <th className="text-left py-3 px-4 font-medium">Status</th>
                    <th className="text-right py-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className={tableBodyCls}>
                  {filteredHistoryLoadings.map((l) => (
                    <tr key={l.id} className={tableRowCls}>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                        {l.loading_no}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                        {l.loading_date ? new Date(l.loading_date).toLocaleDateString('en-IN') : '-'}
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-800 dark:text-slate-200">{l.vehicle_reg || '-'}</td>
                      <td className="py-3 px-4 text-gray-700 dark:text-slate-300">{l.driver_name || '-'}</td>
                      <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400">{l.license_number || '-'}</td>
                      <td className="py-3 px-4 text-xs font-semibold tabular-nums">{l.item_count ?? 0}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={l.status || 'Received'} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => api.loadings.get(l.id!).then(setDetail)}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="View"
                          >
                            <Eye size={14} className="text-gray-500 dark:text-slate-400" />
                          </button>
                          <button
                            onClick={() => api.loadings.get(l.id!).then((d) => printLoadSheet(d))}
                            className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors"
                            title="Print Load Sheet"
                          >
                            <Printer size={14} className="text-indigo-500 dark:text-indigo-400" />
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => remove(l.id!)}
                              className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                              title="Unload"
                            >
                              <Trash2 size={14} className="text-rose-500" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredHistoryLoadings.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-xs text-gray-400 dark:text-slate-500">
                        {filterMode !== 'all' ? 'No loads match your filter' : 'No loads yet'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Review Loading" wide>
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-gray-50/70 dark:bg-slate-800/50 p-3.5 rounded-xl border border-gray-100 dark:border-slate-800">
            <div>
              <span className="text-gray-400">Vehicle:</span>{' '}
              <span className="font-semibold text-gray-900 dark:text-slate-100">
                {vehicles.find((v) => v.id === selectedVehicle)?.reg_number || '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-400">From:</span>{' '}
              <span className="font-medium">{warehouses.find((w) => w.id === fromWarehouse)?.name || '-'}</span>
            </div>
            <div>
              <span className="text-gray-400">To:</span>{' '}
              <span className="font-medium">{warehouses.find((w) => w.id === toWarehouse)?.name || '-'}</span>
            </div>
            <div>
              <span className="text-gray-400">Driver:</span>{' '}
              <span className="font-medium">{drivers.find((d) => d.id === selectedDriver)?.name || '-'}</span>
            </div>
            <div>
              <span className="text-gray-400">Date:</span>{' '}
              <span className="font-medium">{loadingDate ? new Date(loadingDate).toLocaleDateString('en-IN') : '-'}</span>
            </div>
            <div>
              <span className="text-gray-400">LRs:</span> <span className="font-semibold tabular-nums">{selectedLRs.length}</span>
            </div>
          </div>

          <div className="border border-gray-100 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className={tableHeadRowCls}>
                    <th className="text-left py-2.5 px-3 font-medium">LR #</th>
                    <th className="text-left py-2.5 px-3 font-medium">Consignor</th>
                    <th className="text-left py-2.5 px-3 font-medium">Consignee</th>
                    <th className="text-left py-2.5 px-3 font-medium">From → To</th>
                    <th className="text-left py-2.5 px-3 font-medium">Nags</th>
                    <th className="text-left py-2.5 px-3 font-medium">Weight</th>
                    <th className="text-left py-2.5 px-3 font-medium">E-Way Bill</th>
                    <th className="text-left py-2.5 px-3"></th>
                  </tr>
                </thead>
                <tbody className={tableBodyCls}>
                  {reviewLRs.map((b) => (
                    <tr key={b.id} className={`${tableRowCls} text-xs`}>
                      <td className="py-2.5 px-3 font-mono font-semibold">{b.booking_no}</td>
                      <td className="py-2.5 px-3 max-w-[120px] truncate">{b.consignor_name || '-'}</td>
                      <td className="py-2.5 px-3 max-w-[120px] truncate">{b.consignee_name || '-'}</td>
                      <td className="py-2.5 px-3">
                        {b.from_location || '-'} → {b.to_location || '-'}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">{b.num_bags ?? '-'}</td>
                      <td className="py-2.5 px-3 tabular-nums">{b.charged_weight ?? b.actual_weight ?? '-'}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">{b.eway_bill_no || '-'}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => confirmRemoveLR(b.id!)}
                          className="text-rose-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50/70 dark:bg-slate-800/60 font-semibold text-xs border-t border-gray-100 dark:border-slate-800">
                  <tr>
                    <td colSpan={4} className="py-2.5 px-3 text-right">
                      TOTAL:
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">{reviewLRs.reduce((s, b) => s + (b.num_bags ?? 0), 0)}</td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {reviewLRs.reduce((s, b) => s + (b.charged_weight ?? b.actual_weight ?? 0), 0)} kg
                    </td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button onClick={() => setReviewOpen(false)} className={btnSecondaryCls}>
              Back
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const loading: any = {
                    loading_no: 'New',
                    vehicle_id: selectedVehicle,
                    driver_id: selectedDriver,
                    loading_date: loadingDate,
                    vehicle_reg: vehicles.find((v) => v.id === selectedVehicle)?.reg_number,
                    driver_name: drivers.find((d) => d.id === selectedDriver)?.name,
                    bookings: reviewLRs,
                  };
                  printLoadSheet(loading);
                }}
                className={btnSecondaryCls}
              >
                <Printer size={15} /> Print
              </button>
              <button onClick={confirmLoading} className={btnPrimaryCls}>
                <PackageCheck size={15} /> Confirm & Save
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Load Sheet: ${detail?.loading_no || ''}`} wide>
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-gray-50/70 dark:bg-slate-800/50 p-3.5 rounded-xl border border-gray-100 dark:border-slate-800">
              <div>
                <span className="text-gray-400">Vehicle:</span>{' '}
                <span className="font-semibold text-gray-900 dark:text-slate-100">{detail.vehicle_reg}</span>
              </div>
              <div>
                <span className="text-gray-400">From:</span> <span className="font-medium">{detail.from_warehouse_name || '-'}</span>
              </div>
              <div>
                <span className="text-gray-400">To:</span> <span className="font-medium">{detail.to_warehouse_name || '-'}</span>
              </div>
              <div>
                <span className="text-gray-400">Driver:</span> <span className="font-medium">{detail.driver_name || '-'}</span>
              </div>
              <div>
                <span className="text-gray-400">License:</span> <span className="font-medium">{detail.license_number || '-'}</span>
              </div>
              <div>
                <span className="text-gray-400">Date:</span>{' '}
                <span className="font-medium">{detail.loading_date ? new Date(detail.loading_date).toLocaleDateString('en-IN') : '-'}</span>
              </div>
            </div>

            <div className="border border-gray-100 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className={tableHeadRowCls}>
                      <th className="text-left py-2.5 px-3 font-medium">LR #</th>
                      <th className="text-left py-2.5 px-3 font-medium">Consignor</th>
                      <th className="text-left py-2.5 px-3 font-medium">Consignee</th>
                      <th className="text-left py-2.5 px-3 font-medium">From → To</th>
                      <th className="text-left py-2.5 px-3 font-medium">Nags</th>
                      <th className="text-left py-2.5 px-3 font-medium">Weight</th>
                      <th className="text-left py-2.5 px-3 font-medium">E-Way Bill</th>
                      <th className="text-right py-2.5 px-3 font-medium">Freight</th>
                    </tr>
                  </thead>
                  <tbody className={tableBodyCls}>
                    {((detail.bookings || []) as Booking[]).map((b) => (
                      <tr key={b.id} className={`${tableRowCls} text-xs`}>
                        <td className="py-2.5 px-3 font-mono font-semibold">{b.booking_no}</td>
                        <td className="py-2.5 px-3 max-w-[120px] truncate">{b.consignor_name || '-'}</td>
                        <td className="py-2.5 px-3 max-w-[120px] truncate">{b.consignee_name || '-'}</td>
                        <td className="py-2.5 px-3">
                          {b.from_location || '-'} → {b.to_location || '-'}
                        </td>
                        <td className="py-2.5 px-3 tabular-nums">{b.num_bags ?? '-'}</td>
                        <td className="py-2.5 px-3 tabular-nums">{b.charged_weight ?? b.actual_weight ?? '-'}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">{b.eway_bill_no || '-'}</td>
                        <td className="py-2.5 px-3 text-right tabular-nums">₹{(b.freight ?? 0).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50/70 dark:bg-slate-800/60 font-semibold text-xs border-t border-gray-100 dark:border-slate-800">
                    <tr>
                      <td colSpan={4} className="py-2.5 px-3 text-right">
                        TOTAL:
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">{totalBags}</td>
                      <td className="py-2.5 px-3 tabular-nums">{totalWeight} kg</td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
            <div className="flex justify-center pt-1">
              <button onClick={() => printLoadSheet(detail)} className={btnPrimaryCls}>
                <Printer size={15} /> Print Load Sheet
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
