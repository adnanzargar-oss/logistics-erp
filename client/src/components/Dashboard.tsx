import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { api } from '../api';
import { DashboardData } from '../types';
import { useAuth } from '../AuthContext';
import { useNavigate } from '../hooks/useNavigate';
import {
  Search,
  X,
  TrendingUp,
  Package,
  Truck,
  Users,
  IndianRupee,
  Building2,
  Clock,
  FileText,
  ArrowDownToLine,
  PackageCheck,
  Activity,
  Receipt,
  Fuel,
  RefreshCw,
  Plus,
  ChevronRight,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';

interface SearchResult {
  id: number;
  code: string;
  type: 'LRR' | 'Load' | 'Delivery';
  consignor_name?: string;
  consignee_name?: string;
}

interface ActivityEvent {
  type: string;
  id: number;
  ref: string;
  description?: string;
  status?: string;
  created_at?: string;
  event_date?: string;
}

const STATUS_BADGES: Record<string, { badge: string; dot: string }> = {
  Completed: {
    badge: 'text-emerald-700 bg-emerald-50 border-emerald-200/80 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  'In Progress': {
    badge: 'text-amber-700 bg-amber-50 border-amber-200/80 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  Booked: {
    badge: 'text-blue-700 bg-blue-50 border-blue-200/80 dark:text-blue-300 dark:bg-blue-950/50 dark:border-blue-800/60',
    dot: 'bg-blue-500',
  },
  Unloaded: {
    badge: 'text-purple-700 bg-purple-50 border-purple-200/80 dark:text-purple-300 dark:bg-purple-950/50 dark:border-purple-800/60',
    dot: 'bg-purple-500',
  },
};

const TREND_SERIES = [
  { key: 'monthlyBookings', label: 'Bookings', color: '#6366f1', pillBg: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800' },
  { key: 'monthlyLoadings', label: 'Loadings', color: '#10b981', pillBg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800' },
  { key: 'monthlyReceivings', label: 'Receivings', color: '#f59e0b', pillBg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' },
  { key: 'monthlyDeliveries', label: 'Deliveries', color: '#ef4444', pillBg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800' },
] as const;

const ACTIVITY_META: Record<string, { icon: any; colors: string; label: string; page: string; group: 'ops' | 'finance' }> = {
  booking: {
    icon: FileText,
    colors: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/70',
    label: 'LRR',
    page: 'bookings',
    group: 'ops',
  },
  loading: {
    icon: PackageCheck,
    colors: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/70',
    label: 'Load',
    page: 'loadings',
    group: 'ops',
  },
  receiving: {
    icon: ArrowDownToLine,
    colors: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/70',
    label: 'Receiving',
    page: 'receivings',
    group: 'ops',
  },
  delivery: {
    icon: Package,
    colors: 'text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-950/70',
    label: 'Delivery',
    page: 'deliveries',
    group: 'ops',
  },
  invoice: {
    icon: FileText,
    colors: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/70',
    label: 'Invoice',
    page: 'invoices',
    group: 'finance',
  },
  expense: {
    icon: Receipt,
    colors: 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/70',
    label: 'Expense',
    page: 'expenses',
    group: 'finance',
  },
  payment: {
    icon: IndianRupee,
    colors: 'text-teal-600 bg-teal-50 dark:text-teal-400 dark:bg-teal-950/70',
    label: 'Payment',
    page: 'payments',
    group: 'finance',
  },
};

function formatCurrency(val: number | undefined | null): string {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

function formatMonthLabel(ym: string, withYear = false): string {
  const [year, month] = ym.split('-').map(Number);
  if (!year || !month) return ym;
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString('en-US', withYear ? { month: 'short', year: '2-digit' } : { month: 'short' });
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-2">
          <div className="skeleton h-7 w-48 rounded-lg" />
          <div className="skeleton h-4 w-64 rounded-md" />
        </div>
        <div className="skeleton h-10 w-full sm:w-80 rounded-xl" />
      </div>
      <div className="flex flex-col xl:flex-row gap-4">
        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 space-y-3">
                <div className="flex justify-between">
                  <div className="skeleton h-9 w-9 rounded-xl" />
                  <div className="skeleton h-5 w-16 rounded-full" />
                </div>
                <div className="skeleton h-7 w-24 rounded-lg" />
                <div className="skeleton h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-20 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 skeleton h-60 rounded-2xl" />
            <div className="skeleton h-60 rounded-2xl" />
          </div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
        <div className="w-full xl:w-80 skeleton h-[520px] rounded-2xl" />
      </div>
    </div>
  );
}

function MonthlyBookingsChart({ data: chartData }: { data: { month: string; count: number }[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const max = Math.max(...chartData.map((m) => m.count), 1);

  if (chartData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-gray-400 dark:text-slate-500 text-xs">
        <TrendingUp size={20} className="mb-1.5 opacity-40" />
        No booking history in the last 6 months
      </div>
    );
  }

  return (
    <div className="relative pt-4">
      <div className="flex items-end gap-2 sm:gap-3 h-36 sm:h-40 px-1">
        {chartData.map((m, idx) => {
          const pct = Math.max((m.count / max) * 100, m.count > 0 ? 10 : 4);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={m.month}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 flex flex-col items-center h-full justify-end group cursor-default relative"
            >
              {/* Floating value label */}
              <span
                className={`text-[11px] font-semibold tabular-nums mb-1.5 px-1.5 py-0.5 rounded-md transition-all duration-150 ${
                  isHovered
                    ? 'bg-indigo-600 text-white shadow-sm -translate-y-0.5 opacity-100'
                    : 'text-gray-500 dark:text-slate-400 opacity-80'
                }`}
              >
                {m.count}
              </span>

              {/* Bar track */}
              <div className="w-full flex-1 flex items-end bg-slate-100/80 dark:bg-slate-800/70 rounded-t-lg overflow-hidden p-0.5">
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${
                    isHovered
                      ? 'bg-gradient-to-t from-indigo-600 via-indigo-500 to-violet-400 shadow-md shadow-indigo-500/20'
                      : 'bg-gradient-to-t from-indigo-500 to-indigo-400 dark:from-indigo-600 dark:to-indigo-400'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>

              <span className="text-[11px] text-gray-500 dark:text-slate-400 font-medium mt-2">
                {formatMonthLabel(m.month)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OperationsTrendChart({ data: dashboardData }: { data: DashboardData }) {
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({
    monthlyBookings: true,
    monthlyLoadings: true,
    monthlyReceivings: true,
    monthlyDeliveries: true,
  });
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const allMonths = useMemo(() => {
    return [...new Set([
      ...dashboardData.monthlyBookings.map((m) => m.month),
      ...dashboardData.monthlyLoadings.map((m) => m.month),
      ...dashboardData.monthlyReceivings.map((m) => m.month),
      ...dashboardData.monthlyDeliveries.map((m) => m.month),
    ])].sort();
  }, [dashboardData]);

  const toggleSeries = (key: string) => {
    setVisibleKeys((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!Object.values(next).some(Boolean)) return prev; // keep at least 1 active
      return next;
    });
  };

  if (allMonths.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-44 text-gray-400 dark:text-slate-500 text-xs">
        <TrendingUp size={20} className="mb-1.5 opacity-40" />
        No operations trend data yet
      </div>
    );
  }

  const getCount = (month: string, arr: { month: string; count: number }[]) => {
    const found = arr.find((m) => m.month === month);
    return found ? found.count : 0;
  };

  const activeSeries = TREND_SERIES.filter((s) => visibleKeys[s.key]);
  const allValues = allMonths.flatMap((m) =>
    activeSeries.map((s) => getCount(m, (dashboardData as any)[s.key] || []))
  );
  const maxVal = Math.max(...allValues, 1);

  const w = 680;
  const h = 210;
  const pad = { top: 14, right: 20, bottom: 30, left: 36 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const xStep = allMonths.length > 1 ? chartW / (allMonths.length - 1) : 0;
  const toX = (i: number) => (allMonths.length > 1 ? pad.left + i * xStep : pad.left + chartW / 2);
  const toY = (v: number) => pad.top + chartH - (v / maxVal) * chartH;

  const buildPath = (key: string) =>
    allMonths
      .map((m, i) => {
        const val = getCount(m, (dashboardData as any)[key] || []);
        return `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(val)}`;
      })
      .join(' ');

  const hoveredMonth = hoverIndex !== null ? allMonths[hoverIndex] : null;

  return (
    <div className="space-y-3">
      {/* Interactive Legend Toggles */}
      <div className="flex flex-wrap items-center gap-2">
        {TREND_SERIES.map((s) => {
          const active = visibleKeys[s.key];
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${
                active
                  ? s.pillBg
                  : 'bg-gray-50 text-gray-400 border-gray-200 dark:bg-slate-800/60 dark:text-slate-500 dark:border-slate-700 opacity-60'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full transition-opacity"
                style={{ backgroundColor: s.color, opacity: active ? 1 : 0.4 }}
              />
              {s.label}
            </button>
          );
        })}
      </div>

      {/* SVG Chart */}
      <div className="relative overflow-x-auto -mx-1 px-1">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[440px] select-none" style={{ maxWidth: '100%' }}>
          <defs>
            <linearGradient id="bookingsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
            const y = pad.top + chartH - pct * chartH;
            return (
              <g key={pct}>
                <line
                  x1={pad.left}
                  x2={w - pad.right}
                  y1={y}
                  y2={y}
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="1"
                  strokeDasharray={pct === 0 ? undefined : '3 3'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 dark:fill-slate-500 tabular-nums"
                >
                  {Math.round(maxVal * pct)}
                </text>
              </g>
            );
          })}

          {/* Hover vertical guideline */}
          {hoverIndex !== null && (
            <line
              x1={toX(hoverIndex)}
              x2={toX(hoverIndex)}
              y1={pad.top}
              y2={pad.top + chartH}
              className="stroke-indigo-300 dark:stroke-indigo-700"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          {/* Subtle area fill for Bookings when visible */}
          {visibleKeys.monthlyBookings && allMonths.length > 1 && (
            <path
              d={`${buildPath('monthlyBookings')} L${toX(allMonths.length - 1)},${pad.top + chartH} L${toX(0)},${pad.top + chartH} Z`}
              fill="url(#bookingsAreaGrad)"
            />
          )}

          {/* Series Lines */}
          {activeSeries.map((s) => (
            <path
              key={s.key}
              d={buildPath(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth="2.25"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

          {/* Series Points */}
          {activeSeries.map((s) =>
            allMonths.map((m, i) => {
              const val = getCount(m, (dashboardData as any)[s.key] || []);
              const isHighlighted = hoverIndex === i;
              return (
                <circle
                  key={`${s.key}-${m}`}
                  cx={toX(i)}
                  cy={toY(val)}
                  r={isHighlighted ? 5 : 3.25}
                  fill={s.color}
                  className="stroke-white dark:stroke-slate-900 transition-all duration-150"
                  strokeWidth={isHighlighted ? 2 : 1.5}
                />
              );
            })
          )}

          {/* X-axis month labels */}
          {allMonths.map((m, i) => (
            <text
              key={m}
              x={toX(i)}
              y={h - 8}
              textAnchor="middle"
              className={`text-[10px] transition-colors ${
                hoverIndex === i
                  ? 'fill-indigo-600 dark:fill-indigo-400 font-semibold'
                  : 'fill-slate-400 dark:fill-slate-500'
              }`}
            >
              {formatMonthLabel(m, true)}
            </text>
          ))}

          {/* Invisible hover columns for easy interaction */}
          {allMonths.map((m, i) => {
            const colWidth = allMonths.length > 1 ? Math.max(chartW / allMonths.length, 24) : chartW;
            return (
              <rect
                key={`hit-${m}`}
                x={toX(i) - colWidth / 2}
                y={pad.top}
                width={colWidth}
                height={chartH + 24}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIndex(i)}
                onMouseLeave={() => setHoverIndex(null)}
              />
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        {hoverIndex !== null && hoveredMonth && (
          <div
            className="pointer-events-none absolute top-2 z-20 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2 text-xs min-w-[140px]"
            style={{
              left: hoverIndex > allMonths.length / 2 ? 'auto' : `min(calc(${(hoverIndex / Math.max(allMonths.length - 1, 1)) * 100}% + 12px), calc(100% - 160px))`,
              right: hoverIndex > allMonths.length / 2 ? `min(calc(${((allMonths.length - 1 - hoverIndex) / Math.max(allMonths.length - 1, 1)) * 100}% + 12px), calc(100% - 160px))` : 'auto',
            }}
          >
            <p className="font-semibold text-gray-900 dark:text-slate-100 mb-1.5 pb-1 border-b border-gray-100 dark:border-slate-700">
              {formatMonthLabel(hoveredMonth, true)}
            </p>
            <div className="space-y-1">
              {activeSeries.map((s) => {
                const count = getCount(hoveredMonth, (dashboardData as any)[s.key] || []);
                return (
                  <div key={s.key} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.label}
                    </span>
                    <span className="font-semibold tabular-nums text-gray-900 dark:text-slate-100">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<'All' | 'Booked' | 'In Progress' | 'Completed'>('All');
  const [activityFilter, setActivityFilter] = useState<'all' | 'ops' | 'finance'>('all');
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const onNavigate = useNavigate();

  const canAccess = useCallback(
    (mod: string) => !user || user.role === 'super_admin' || !user.allowed_modules || mod in user.allowed_modules,
    [user]
  );

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [d, a] = await Promise.all([api.dashboard.get(), api.dashboard.activity()]);
      setData(d);
      setActivity(Array.isArray(a) ? a : []);
    } catch (err) {
      console.error(err);
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setShowResults(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const doSearch = async (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    try {
      const d = await api.search(q);
      setSearchResults(Array.isArray(d) ? d : []);
      setShowResults(true);
    } catch (err) {
      console.error(err);
    }
  };

  const resultPage = (r: SearchResult) => {
    const pages: Record<string, string> = { LRR: 'bookings', Load: 'loadings', Delivery: 'deliveries' };
    return pages[r.type] || 'bookings';
  };

  const filteredBookings = useMemo(() => {
    if (!data?.recentBookings) return [];
    if (bookingFilter === 'All') return data.recentBookings;
    return data.recentBookings.filter((b) => b.status === bookingFilter);
  }, [data?.recentBookings, bookingFilter]);

  const filteredActivity = useMemo(() => {
    if (activityFilter === 'all') return activity;
    return activity.filter((ev) => (ACTIVITY_META[ev.type]?.group || 'ops') === activityFilter);
  }, [activity, activityFilter]);

  if (!data) return <DashboardSkeleton />;

  const totalBookings = data.bookings.total_bookings || 0;
  const completedBookings = data.bookings.completed || 0;
  const inProgressBookings = data.bookings.in_progress || 0;
  const bookedBookings = data.bookings.booked || 0;
  const completionPct = totalBookings > 0 ? Math.round((completedBookings / totalBookings) * 100) : 0;

  const activeVehicles = data.vehicles.active || 0;
  const totalVehicles = data.vehicles.total || 0;
  const fleetUtilPct = totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0;

  const activeDrivers = data.drivers.active || 0;
  const totalDrivers = data.drivers.total || 0;

  const totalInvoiced = data.invoices.total_amount || 0;
  const paidAmount = data.invoices.paid_amount || 0;
  const outstandingAmount = data.invoices.outstanding || 0;
  const collectionPct = totalInvoiced > 0 ? Math.round((paidAmount / totalInvoiced) * 100) : 0;

  const todayLoadings = data.todayOps?.loadings || 0;
  const todayReceivings = data.todayOps?.receivings || 0;
  const todayDeliveries = data.todayOps?.deliveries || 0;
  const todayTotal = todayLoadings + todayReceivings + todayDeliveries;

  const sixMonthBookingsSum = data.monthlyBookings.reduce((sum, m) => sum + (m.count || 0), 0);
  const formattedToday = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="space-y-5 relative">
      {/* Subtle Background Watermark */}
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-0">
        <svg viewBox="0 0 468.62 308.07" className="w-[300px] h-auto opacity-[0.035] dark:opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
          <path fill="#ef453c" d="M204.18,163.65c21.38,24.62-15.53,62.07-32.17,29.03-14.83-.59-95.46-16.1-64.28-36.02,21.86,5.71,42.78,17.49,65.73,17.49,0-.19-.01-.39-.02-.58-10.93-3.18-81.37-12.81-61.44-28.05-31.28-12.46-79.7-55.6-22.06-70.16-31.1-1.69-110.39,8.25-73.7,53.75,15.36,18.78,38.28,31.83,59.47,43.55,15,4.77,10.99,24.08,18.13,35.66,8.79,22.99,24.43,45.98,44.43,60.52,2.98,4.08,8.62,8.62,13.24,9.9,60.77,44.39,153.5,29.63,200.41-28.35-22.43-3.02-44-7.63-65.81-13.18,80.28,9.01,280.12-7.83,112.46-94.04,67.56,68.06-90.76,54.84-125.67,47.1.05,9.9-50.1.38-61.18,2.07-4.85-6.15,7.38-25.8-7.54-28.69Z" />
          <path fill="#2c2660" d="M316.71,195.75c56.09,3.79,132.62-1.53,81.87-52.57,167.77,86.27-32.39,103.03-112.46,94.04,21.81,5.54,43.38,10.16,65.81,13.18-46.91,57.98-139.65,72.74-200.41,28.35-4.62-1.27-10.26-5.81-13.24-9.9-20-14.53-35.64-37.53-44.43-60.51-7.13-11.58-3.13-30.9-18.12-35.66-21.19-11.73-44.12-24.77-59.48-43.55-36.66-45.51,42.57-55.41,73.7-53.75-57.67,14.58-9.19,57.7,22.06,70.16-19.92,15.22,50.4,24.85,61.44,28.05,0,.19.01.39.02.58-22.96,0-43.87-11.79-65.73-17.49-31.12,19.93,49.3,35.4,64.28,36.02,16.68,33.06,53.53-4.46,32.18-29.03,14.92,2.92,2.69,22.52,7.53,28.68,10.98-1.64,61.52,7.78,61.19-2.06,8.68,1.93,25.11,4.21,43.8,5.48" />
        </svg>
      </div>

      <div className="relative z-10 space-y-5">
        {/* ── Header & Command Controls ── */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100 tracking-tight">
                Operations Dashboard
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              <span>Planet Transport operations overview</span>
              <span className="text-gray-300 dark:text-slate-700">•</span>
              <span className="inline-flex items-center gap-1 text-gray-500 dark:text-slate-400">
                <CalendarDays size={13} />
                {formattedToday}
              </span>
            </p>
          </div>

          {/* Search + Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div ref={searchRef} className="relative flex-1 sm:flex-none sm:w-72">
              <div className="flex items-center bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                <Search size={15} className="text-gray-400 dark:text-slate-500 mr-2 shrink-0" />
                <input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => doSearch(e.target.value)}
                  placeholder="Search LRR, consignor, load..."
                  className="flex-1 bg-transparent text-sm outline-none text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 min-w-0 !border-0 !p-0 !shadow-none focus:!ring-0"
                />
                {searchQuery ? (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setShowResults(false);
                    }}
                    className="p-0.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md"
                    aria-label="Clear search"
                  >
                    <X size={14} className="text-gray-400" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-block text-[10px] font-medium text-gray-400 dark:text-slate-500 bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-slate-700">
                    /
                  </kbd>
                )}
              </div>

              {showResults && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl z-50 max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-800">
                  {searchResults.length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-slate-500 p-4 text-center">No results found</p>
                  ) : (
                    searchResults.map((r, i) => (
                      <div
                        key={`${r.type}-${r.id}-${i}`}
                        onClick={() => {
                          setShowResults(false);
                          onNavigate(resultPage(r), r.id);
                        }}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-800/80 cursor-pointer transition-colors"
                      >
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase shrink-0 ${
                            r.type === 'LRR'
                              ? 'text-indigo-700 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-950/70'
                              : r.type === 'Load'
                              ? 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/70'
                              : 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/70'
                          }`}
                        >
                          {r.type}
                        </span>
                        <span className="font-mono text-xs font-semibold text-gray-800 dark:text-slate-100 shrink-0">
                          {r.code}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-slate-400 truncate flex-1">
                          {r.consignor_name || ''}
                          {r.consignor_name && r.consignee_name ? ' → ' : ''}
                          {r.consignee_name || ''}
                        </span>
                        <ChevronRight size={13} className="text-gray-300 dark:text-slate-600 shrink-0" />
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {canAccess('bookings') && (
              <button
                onClick={() => onNavigate('bookings')}
                className="btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20 transition-all"
              >
                <Plus size={14} />
                <span>Bookings</span>
              </button>
            )}

            <button
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              title="Refresh dashboard"
              className="btn-press inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 shadow-sm transition-all disabled:opacity-60"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin text-indigo-600' : ''} />
            </button>
          </div>
        </div>

        {/* ── Main Content + Activity Sidebar ── */}
        <div className="flex flex-col xl:flex-row gap-4 items-start">
          {/* Left Main Column */}
          <div className="flex-1 min-w-0 w-full space-y-4 stagger-child">
            {/* 1. Primary KPI Cards (4 equal columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Total Bookings */}
              <div
                onClick={() => onNavigate('bookings')}
                className="card-lift btn-press bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/70 rounded-xl group-hover:scale-105 transition-transform">
                      <Package size={18} className="text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 tabular-nums">
                      {completionPct}% done
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 tabular-nums">
                    {totalBookings.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Total Bookings</p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 space-y-2">
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                    {totalBookings > 0 && (
                      <>
                        <div className="bg-emerald-500 h-full" style={{ width: `${(completedBookings / totalBookings) * 100}%` }} />
                        <div className="bg-amber-400 h-full" style={{ width: `${(inProgressBookings / totalBookings) * 100}%` }} />
                        <div className="bg-blue-400 h-full" style={{ width: `${(bookedBookings / totalBookings) * 100}%` }} />
                      </>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400 tabular-nums">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {completedBookings} Done
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      {inProgressBookings} Active
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      {bookedBookings} New
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Fleet & Drivers */}
              <div
                onClick={() => onNavigate('fleet')}
                className="card-lift btn-press bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/70 rounded-xl group-hover:scale-105 transition-transform">
                      <Truck size={18} className="text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 tabular-nums">
                      {fleetUtilPct}% active
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 tabular-nums">{activeVehicles}</p>
                    <span className="text-xs text-gray-400 dark:text-slate-500 tabular-nums">/ {totalVehicles}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Active Vehicles</p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 space-y-2">
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                      style={{ width: `${fleetUtilPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Users size={11} className="text-emerald-600 dark:text-emerald-400" />
                      Active Drivers
                    </span>
                    <span className="font-semibold text-gray-800 dark:text-slate-200 tabular-nums">
                      {activeDrivers} / {totalDrivers}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customers */}
              <div
                onClick={() => onNavigate('customers')}
                className="card-lift btn-press bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 bg-violet-50 dark:bg-violet-950/70 rounded-xl group-hover:scale-105 transition-transform">
                      <Building2 size={18} className="text-violet-600 dark:text-violet-400" />
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      Directory <ChevronRight size={12} />
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 tabular-nums">
                    {(data.customerCount || 0).toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Customers</p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                  <span>Payments Recorded</span>
                  <span className="font-semibold text-gray-800 dark:text-slate-200 tabular-nums">
                    {(data.payments?.total_payments || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Outstanding Receivables */}
              <div
                onClick={() => onNavigate('invoices')}
                className="card-lift btn-press bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 bg-amber-50 dark:bg-amber-950/70 rounded-xl group-hover:scale-105 transition-transform">
                      <IndianRupee size={18} className="text-amber-600 dark:text-amber-400" />
                    </div>
                    <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400 tabular-nums">
                      {data.invoices.total || 0} invoices
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 tabular-nums truncate">
                    {formatCurrency(outstandingAmount)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Outstanding</p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 space-y-2">
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
                      style={{ width: `${collectionPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-gray-500 dark:text-slate-400">
                      Paid <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">{formatCurrency(paidAmount)}</span>
                    </span>
                    <span className="font-semibold text-gray-700 dark:text-slate-200 tabular-nums">{collectionPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Secondary Operational Pulse Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div
                onClick={() => onNavigate('loadings')}
                className="bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-gray-100 dark:border-slate-800 shadow-sm hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400">In Transit</span>
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {data.loadingStats?.in_transit || 0}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Package size={16} />
                </div>
              </div>

              <div
                onClick={() => onNavigate('receivings')}
                className="bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-gray-100 dark:border-slate-800 shadow-sm hover:border-purple-200 dark:hover:border-purple-800 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400">Received Loads</span>
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {data.loadingStats?.received || 0}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                  <Clock size={16} />
                </div>
              </div>

              <div
                onClick={() => onNavigate('fuel')}
                className="bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-gray-100 dark:border-slate-800 shadow-sm hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400">Fuel Cost (30d)</span>
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100 tabular-nums mt-0.5 truncate">
                    {formatCurrency(data.fuel?.total_cost)}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 shrink-0">
                  <IndianRupee size={16} />
                </div>
              </div>

              <div
                onClick={() => onNavigate('fuel')}
                className="bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-gray-100 dark:border-slate-800 shadow-sm hover:border-teal-200 dark:hover:border-teal-800 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400">Fuel Volume (30d)</span>
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {(data.fuel?.total_liters || 0).toFixed(0)} L
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                  <Fuel size={16} />
                </div>
              </div>
            </div>

            {/* 3. Monthly Bookings + Today's Movement */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Monthly Bookings Bar Chart */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Monthly Bookings</h3>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">Last 6 months booking volume</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 tabular-nums">
                      {sixMonthBookingsSum} total
                    </span>
                    <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/70 rounded-lg">
                      <TrendingUp size={14} className="text-indigo-500 dark:text-indigo-400" />
                    </div>
                  </div>
                </div>
                <MonthlyBookingsChart data={data.monthlyBookings} />
              </div>

              {/* Today's Movement */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Today&apos;s Movement</h3>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">Daily dispatch pipeline</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
                    {todayTotal} ops
                  </span>
                </div>

                <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                  <button
                    onClick={() => onNavigate('loadings')}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gray-50/80 dark:bg-slate-800/60 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 border border-transparent hover:border-emerald-200 dark:hover:border-emerald-800/60 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-emerald-100/80 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                        <PackageCheck size={15} />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-slate-200">Loadings</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-slate-100 tabular-nums">{todayLoadings}</span>
                      <ChevronRight size={14} className="text-gray-300 dark:text-slate-600 group-hover:text-emerald-600 transition-colors" />
                    </div>
                  </button>

                  <button
                    onClick={() => onNavigate('receivings')}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gray-50/80 dark:bg-slate-800/60 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 border border-transparent hover:border-blue-200 dark:hover:border-blue-800/60 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-blue-100/80 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                        <ArrowDownToLine size={15} />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-slate-200">Receivings</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-slate-100 tabular-nums">{todayReceivings}</span>
                      <ChevronRight size={14} className="text-gray-300 dark:text-slate-600 group-hover:text-blue-600 transition-colors" />
                    </div>
                  </button>

                  <button
                    onClick={() => onNavigate('deliveries')}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gray-50/80 dark:bg-slate-800/60 hover:bg-orange-50/70 dark:hover:bg-orange-950/40 border border-transparent hover:border-orange-200 dark:hover:border-orange-800/60 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-orange-100/80 dark:bg-orange-950 text-orange-600 dark:text-orange-400">
                        <Package size={15} />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-slate-200">Deliveries</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-slate-100 tabular-nums">{todayDeliveries}</span>
                      <ChevronRight size={14} className="text-gray-300 dark:text-slate-600 group-hover:text-orange-600 transition-colors" />
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Interactive Operations Trend */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Operations Trend</h3>
                  <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
                    Hover chart to inspect monthly counts · click badges to toggle series
                  </p>
                </div>
                <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/70 rounded-lg">
                  <TrendingUp size={14} className="text-indigo-500 dark:text-indigo-400" />
                </div>
              </div>
              <OperationsTrendChart data={data} />
            </div>

            {/* 5. Recent Bookings Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400">
                    <FileText size={14} />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Recent Bookings</h3>
                  <span className="text-[11px] text-gray-400 dark:text-slate-500 tabular-nums">
                    ({filteredBookings.length})
                  </span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <div className="inline-flex items-center bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg">
                    {(['All', 'Booked', 'In Progress', 'Completed'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => setBookingFilter(status)}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
                          bookingFilter === status
                            ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm'
                            : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => onNavigate('bookings')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 ml-1"
                  >
                    View all <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[11px] text-gray-400 dark:text-slate-400 uppercase tracking-wider bg-gray-50/70 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800">
                      <th className="text-left py-2.5 px-4 sm:px-5 font-medium">LR #</th>
                      <th className="text-left py-2.5 px-4 sm:px-5 font-medium">Consignor</th>
                      <th className="text-left py-2.5 px-4 sm:px-5 font-medium hidden sm:table-cell">Consignee</th>
                      <th className="text-right py-2.5 px-4 sm:px-5 font-medium hidden md:table-cell">Amount</th>
                      <th className="text-right py-2.5 px-4 sm:px-5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {filteredBookings.map((b) => {
                      const statusStyle = STATUS_BADGES[b.status];
                      return (
                        <tr
                          key={b.id}
                          onClick={() => onNavigate('bookings', b.id)}
                          className="table-row hover:bg-indigo-50/40 dark:hover:bg-slate-800/70 cursor-pointer transition-colors group"
                        >
                          <td className="py-3 px-4 sm:px-5 font-mono text-xs font-semibold text-gray-800 dark:text-slate-100">
                            {b.booking_no}
                          </td>
                          <td className="py-3 px-4 sm:px-5 text-xs text-gray-700 dark:text-slate-300 truncate max-w-[140px]">
                            {b.consignor_name || '-'}
                          </td>
                          <td className="py-3 px-4 sm:px-5 text-xs text-gray-500 dark:text-slate-400 truncate max-w-[150px] hidden sm:table-cell">
                            {b.consignee_name || '-'}
                          </td>
                          <td className="py-3 px-4 sm:px-5 text-xs text-right font-semibold text-gray-800 dark:text-slate-200 tabular-nums hidden md:table-cell">
                            {b.grand_total ? formatCurrency(b.grand_total) : '-'}
                          </td>
                          <td className="py-3 px-4 sm:px-5 text-right">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                                statusStyle?.badge ||
                                'text-gray-600 bg-gray-50 border-gray-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle?.dot || 'bg-gray-400'}`} />
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-xs text-gray-400 dark:text-slate-500">
                          {bookingFilter === 'All' ? 'No bookings yet' : `No ${bookingFilter.toLowerCase()} bookings`}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ── Right Activity Sidebar ── */}
          <div className="w-full xl:w-80 shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col max-h-[600px] xl:max-h-[calc(100vh-8.5rem)] xl:sticky xl:top-4 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-gray-100 dark:border-slate-800 space-y-2.5 bg-gradient-to-r from-indigo-50/40 via-purple-50/30 to-transparent dark:from-indigo-950/30 dark:via-purple-950/20 dark:to-transparent">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-100/80 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                  <Activity size={14} />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Recent Activity</h3>
                <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400 ml-auto tabular-nums">
                  {filteredActivity.length} events
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-gray-100/90 dark:bg-slate-800 p-0.5 rounded-lg">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'ops', label: 'Operations' },
                    { id: 'finance', label: 'Finance' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActivityFilter(tab.id)}
                    className={`py-1 rounded-md text-[11px] font-medium transition-all ${
                      activityFilter === tab.id
                        ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-gray-100 dark:divide-slate-800/80">
              {filteredActivity.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-slate-500 text-center py-10">No recent activity</p>
              ) : (
                filteredActivity.map((ev, i) => {
                  const meta = ACTIVITY_META[ev.type] || {
                    icon: FileText,
                    colors: 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-slate-400',
                    label: ev.type,
                    page: 'dashboard',
                  };
                  const Icon = meta.icon;
                  const date = ev.event_date || ev.created_at;
                  return (
                    <div
                      key={`${ev.type}-${ev.id}-${i}`}
                      onClick={() => onNavigate(meta.page, ev.id)}
                      className="px-4 py-3 hover:bg-gray-50/80 dark:hover:bg-slate-800/60 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`p-1.5 rounded-lg mt-0.5 shrink-0 ${meta.colors}`}>
                          <Icon size={13} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`text-[10px] font-semibold uppercase tracking-wide ${meta.colors.split(' ')[0]}`}>
                                {meta.label}
                              </span>
                              {ev.status && (
                                <span className="text-[10px] text-gray-400 dark:text-slate-500 truncate">
                                  · {ev.status}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-gray-400 dark:text-slate-500 shrink-0 tabular-nums">
                              {date ? new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ''}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 truncate mt-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {ev.ref}
                          </p>
                          {ev.description && (
                            <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                              {ev.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
