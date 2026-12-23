import { useEffect, useState, useRef } from 'react';
import { api } from '../api';
import { Customer } from '../types';
import { Plus, Edit2, Building2, Phone, Mail, ChevronDown, Check, X, Package, IndianRupee } from 'lucide-react';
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

const CUSTOMER_TYPES = ['Corporate', 'Individual', 'Government', 'Distributor', 'Manufacturer', 'Retailer', 'E-commerce'];
const CUSTOMER_STATUSES = ['Active', 'Inactive', 'Blacklisted', 'Suspended'];
const ALL_TAGS = [
  'VIP',
  'Premium',
  'High Volume',
  'Export',
  'Import',
  'E-commerce',
  'Cash Customer',
  'Credit Customer',
  'Furniture',
  'Pharma',
  'Fragile Cargo',
  'Temperature Controlled',
  'High Priority',
];

const typeColors: Record<string, string> = {
  Corporate: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60',
  Individual: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  Government: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/60',
  Distributor: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800/60',
  Manufacturer: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/60',
  Retailer: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-800/60',
  'E-commerce': 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/60',
};

const tagColors = [
  'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
];

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filterType, setFilterType] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [filterTag, setFilterTag] = useState<string[]>([]);
  const [searchText, setSearchText] = useState('');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<Customer | null>(null);
  const [form, setForm] = useState<Customer>({
    name: '',
    company: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    customer_type: 'Individual',
    account_manager: '',
    tags: [],
  });

  const load = () =>
    api.customers.list().then((data) =>
      setCustomers(
        data.map((c: any) => ({
          ...c,
          tags: typeof c.tags === 'string' ? JSON.parse(c.tags) : c.tags || [],
        }))
      )
    );

  useEffect(() => {
    load();
  }, []);

  const filtered = customers.filter((c) => {
    if (filterType.length && !filterType.includes(c.customer_type || '')) return false;
    if (filterStatus.length && !filterStatus.includes(c.status || '')) return false;
    if (filterTag.length && !filterTag.some((t) => c.tags?.includes(t))) return false;
    if (
      searchText &&
      !c.name.toLowerCase().includes(searchText.toLowerCase()) &&
      !c.company?.toLowerCase().includes(searchText.toLowerCase()) &&
      !c.phone?.includes(searchText)
    )
      return false;
    return true;
  });

  const hasFilters = filterType.length || filterStatus.length || filterTag.length || searchText;

  const toggleFilter = (arr: string[], set: (v: string[]) => void, val: string) =>
    set(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const openCreate = () => {
    setEdit(null);
    setForm({
      name: '',
      company: '',
      phone: '',
      email: '',
      address: '',
      gstin: '',
      customer_type: 'Individual',
      account_manager: '',
      tags: [],
    });
    setModal(true);
  };

  const save = async () => {
    if (edit?.id) await api.customers.update(edit.id, form);
    else await api.customers.create(form);
    setModal(false);
    load();
  };

  const toggleTag = (tag: string) => {
    setForm((f) => ({
      ...f,
      tags: f.tags?.includes(tag) ? f.tags.filter((t) => t !== tag) : [...(f.tags || []), tag],
    }));
  };

  const addCustomTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags?.includes(t)) {
      setForm((f) => ({ ...f, tags: [...(f.tags || []), t] }));
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomTag();
    }
  };

  const totalBookings = customers.reduce((s, c) => s + (c.total_bookings || 0), 0);
  const totalInvoiced = customers.reduce((s, c) => s + (c.total_invoiced || 0), 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Building2}
        iconBg="bg-violet-50 dark:bg-violet-950/70"
        iconColor="text-violet-600 dark:text-violet-400"
        title="Customers"
        subtitle="Manage consignors, consignees, GSTIN records, and account tags"
        badge={
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300 tabular-nums">
            {filtered.length}
            {hasFilters && customers.length !== filtered.length ? ` / ${customers.length}` : ''}
          </span>
        }
        actions={
          <button onClick={openCreate} className={btnPrimaryCls}>
            <Plus size={15} /> Add Customer
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatTile
          label="Total Customers"
          value={customers.length}
          icon={Building2}
          iconBg="bg-violet-50 dark:bg-violet-950/70"
          iconColor="text-violet-600 dark:text-violet-400"
        />
        <StatTile label="Total Customer Bookings" value={totalBookings.toLocaleString('en-IN')} icon={Package} />
        <StatTile
          label="Total Invoiced"
          value={`₹${totalInvoiced.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          iconBg="bg-emerald-50 dark:bg-emerald-950/70"
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" ref={dropdownRef}>
        <div className="relative">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
              filterType.length
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800'
                : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-indigo-300'
            }`}
          >
            Type{' '}
            {filterType.length > 0 && (
              <span className="bg-indigo-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {filterType.length}
              </span>
            )}
            <ChevronDown size={12} />
          </button>
          {openDropdown === 'type' && (
            <div className="absolute top-full left-0 mt-1.5 w-48 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-xl z-20 p-2 space-y-0.5">
              {CUSTOMER_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => toggleFilter(filterType, setFilterType, t)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors ${
                    filterType.includes(t)
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                      filterType.includes(t) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {filterType.includes(t) && <Check size={10} className="text-white" />}
                  </div>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
              filterStatus.length
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800'
                : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-indigo-300'
            }`}
          >
            Status{' '}
            {filterStatus.length > 0 && (
              <span className="bg-indigo-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {filterStatus.length}
              </span>
            )}
            <ChevronDown size={12} />
          </button>
          {openDropdown === 'status' && (
            <div className="absolute top-full left-0 mt-1.5 w-44 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-xl z-20 p-2 space-y-0.5">
              {CUSTOMER_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleFilter(filterStatus, setFilterStatus, s)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors ${
                    filterStatus.includes(s)
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                      filterStatus.includes(s) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {filterStatus.includes(s) && <Check size={10} className="text-white" />}
                  </div>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'tags' ? null : 'tags')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
              filterTag.length
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800'
                : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-indigo-300'
            }`}
          >
            Tags{' '}
            {filterTag.length > 0 && (
              <span className="bg-indigo-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {filterTag.length}
              </span>
            )}
            <ChevronDown size={12} />
          </button>
          {openDropdown === 'tags' && (
            <div className="absolute top-full left-0 mt-1.5 w-56 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-xl z-20 p-2 space-y-0.5 max-h-60 overflow-y-auto">
              {ALL_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleFilter(filterTag, setFilterTag, tag)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors ${
                    filterTag.includes(tag)
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                      filterTag.includes(tag) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {filterTag.includes(tag) && <Check size={10} className="text-white" />}
                  </div>
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        <SearchInput
          value={searchText}
          onChange={setSearchText}
          placeholder="Search name, company, phone..."
          className="flex-1 min-w-[200px] max-w-xs py-1.5"
        />

        {hasFilters && (
          <button
            onClick={() => {
              setFilterType([]);
              setFilterStatus([]);
              setFilterTag([]);
              setSearchText('');
            }}
            className="text-xs font-medium text-gray-400 hover:text-rose-500 px-2"
          >
            Clear all
          </button>
        )}
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeadRowCls}>
                <th className="text-left py-3 px-4 font-medium">Customer</th>
                <th className="text-left py-3 px-4 font-medium">Type</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Contact</th>
                <th className="text-left py-3 px-4 font-medium">Tags</th>
                <th className="text-center py-3 px-3 font-medium">Bkgs</th>
                <th className="text-center py-3 px-3 font-medium">Nags</th>
                <th className="text-right py-3 px-4 font-medium">Invoiced</th>
                <th className="text-center py-3 px-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className={tableBodyCls}>
              {filtered.map((c) => (
                <tr key={c.id} className={tableRowCls}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950/70 flex items-center justify-center shrink-0">
                        <Building2 size={15} className="text-violet-600 dark:text-violet-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-slate-100 text-xs sm:text-sm">{c.name}</p>
                        {c.customer_no && <p className="text-[11px] font-mono text-indigo-500">{c.customer_no}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {c.customer_type && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                          typeColors[c.customer_type] || ''
                        }`}
                      >
                        {c.customer_type}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={c.status || 'Active'} />
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400">
                    {c.phone && (
                      <p className="flex items-center gap-1 tabular-nums">
                        <Phone size={11} />
                        {c.phone}
                      </p>
                    )}
                    {c.email && (
                      <p className="flex items-center gap-1 truncate max-w-[180px]">
                        <Mail size={11} />
                        {c.email}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {c.tags && c.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 max-w-[160px]">
                        {c.tags.slice(0, 2).map((tag, i) => (
                          <span
                            key={tag}
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium ${tagColors[i % tagColors.length]}`}
                          >
                            {tag}
                          </span>
                        ))}
                        {c.tags.length > 2 && <span className="text-[10px] text-gray-400 ml-0.5">+{c.tags.length - 2}</span>}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center text-xs font-semibold text-gray-700 dark:text-slate-200 tabular-nums">
                    {c.total_bookings || 0}
                  </td>
                  <td className="py-3 px-3 text-center text-xs font-semibold text-gray-700 dark:text-slate-200 tabular-nums">
                    {c.total_nags_received || 0}
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                    ₹{(c.total_invoiced || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={() => {
                        setEdit(c);
                        setForm({ ...c, tags: c.tags || [] });
                        setModal(true);
                      }}
                      className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Edit2 size={14} className="text-gray-500 dark:text-slate-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {customers.length === 0 && (
            <div className="text-center py-14 text-gray-400 dark:text-slate-500">
              <Building2 size={36} className="mx-auto mb-3 text-gray-300 dark:text-slate-700" />
              <p className="text-xs">No customers added yet</p>
            </div>
          )}
          {customers.length > 0 && filtered.length === 0 && (
            <div className="text-center py-14 text-gray-400 dark:text-slate-500">
              <p className="text-xs">No customers match your filters</p>
              <button
                onClick={() => {
                  setFilterType([]);
                  setFilterStatus([]);
                  setFilterTag([]);
                  setSearchText('');
                }}
                className="text-indigo-600 dark:text-indigo-400 hover:underline text-xs font-medium mt-2"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Customer' : 'Add Customer'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="col-span-2">
            <label className={labelCls}>Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Company</label>
            <input
              value={form.company || ''}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Customer Type</label>
            <select
              value={form.customer_type || 'Individual'}
              onChange={(e) => setForm({ ...form, customer_type: e.target.value })}
              className={selectCls}
            >
              {CUSTOMER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={form.status || 'Active'}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={selectCls}
            >
              {CUSTOMER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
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
            <label className={labelCls}>GSTIN</label>
            <input
              value={form.gstin || ''}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Account Manager</label>
            <input
              value={form.account_manager || ''}
              onChange={(e) => setForm({ ...form, account_manager: e.target.value })}
              className={inputCls}
              placeholder="Person responsible"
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
          <div className="col-span-2">
            <label className={labelCls}>Tags</label>
            {form.tags && form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800"
                  >
                    {tag}
                    <button type="button" onClick={() => toggleTag(tag)} className="hover:text-indigo-900">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2 mb-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                className={`${inputCls} py-1.5 text-xs flex-1`}
                placeholder="Type custom tag and press Enter"
              />
              <button type="button" onClick={addCustomTag} className={`${btnPrimaryCls} py-1.5 px-3 text-xs`}>
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    form.tags?.includes(tag)
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-700'
                      : 'bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 border-gray-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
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
