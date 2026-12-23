import React from 'react';
import { Search, X } from 'lucide-react';

export const inputCls =
  'w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all';

export const selectCls =
  'w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all';

export const labelCls =
  'block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5';

export const btnPrimaryCls =
  'btn-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm sm:text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed';

export const btnSecondaryCls =
  'btn-press inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm sm:text-base font-medium bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed';

export const btnDangerCls =
  'btn-press inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm sm:text-base font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-600/20 transition-all disabled:opacity-50';

export const cardCls =
  'bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm';

export const tableHeadRowCls =
  'text-[11px] text-gray-400 dark:text-slate-400 uppercase tracking-wider bg-gray-50/70 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800';

export const tableBodyCls =
  'divide-y divide-gray-100 dark:divide-slate-800';

export const tableRowCls =
  'table-row hover:bg-indigo-50/40 dark:hover:bg-slate-800/70 transition-colors';

interface PageHeaderProps {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({
  icon: Icon,
  iconBg = 'bg-indigo-50 dark:bg-indigo-950/70',
  iconColor = 'text-indigo-600 dark:text-indigo-400',
  title,
  subtitle,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`p-2.5 rounded-xl shrink-0 ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100 tracking-tight truncate">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg?: string;
  iconColor?: string;
  onClick?: () => void;
}

export function StatTile({
  label,
  value,
  sub,
  icon: Icon,
  iconBg = 'bg-indigo-50 dark:bg-indigo-950/70',
  iconColor = 'text-indigo-600 dark:text-indigo-400',
  onClick,
}: StatTileProps) {
  return (
    <div
        onClick={onClick}
        className={`bg-white dark:bg-slate-900 rounded-2xl p-3.5 sm:p-4 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 ${
          onClick ? 'card-lift btn-press cursor-pointer' : ''
        }`}
      >
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-gray-500 dark:text-slate-400 truncate">{label}</p>
        <p className="text-xl font-bold text-gray-900 dark:text-slate-100 tabular-nums mt-0.5 truncate">
          {value}
        </p>
        {sub && <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5 truncate">{sub}</p>}
      </div>
      <div className={`p-2.5 rounded-xl shrink-0 ${iconBg}`}>
        <Icon size={18} className={iconColor} />
      </div>
    </div>
  );
}

const BADGE_VARIANTS = {
  emerald: {
    badge: 'text-emerald-700 bg-emerald-50 border-emerald-200/80 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  amber: {
    badge: 'text-amber-700 bg-amber-50 border-amber-200/80 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  blue: {
    badge: 'text-blue-700 bg-blue-50 border-blue-200/80 dark:text-blue-300 dark:bg-blue-950/50 dark:border-blue-800/60',
    dot: 'bg-blue-500',
  },
  indigo: {
    badge: 'text-indigo-700 bg-indigo-50 border-indigo-200/80 dark:text-indigo-300 dark:bg-indigo-950/50 dark:border-indigo-800/60',
    dot: 'bg-indigo-500',
  },
  purple: {
    badge: 'text-purple-700 bg-purple-50 border-purple-200/80 dark:text-purple-300 dark:bg-purple-950/50 dark:border-purple-800/60',
    dot: 'bg-purple-500',
  },
  rose: {
    badge: 'text-rose-700 bg-rose-50 border-rose-200/80 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-800/60',
    dot: 'bg-rose-500',
  },
  slate: {
    badge: 'text-gray-600 bg-gray-100 border-gray-200/80 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
    dot: 'bg-gray-400',
  },
} as const;

const STATUS_TO_VARIANT: Record<string, keyof typeof BADGE_VARIANTS> = {
  completed: 'emerald',
  delivered: 'emerald',
  paid: 'emerald',
  active: 'emerald',
  approved: 'emerald',
  received: 'purple',
  unloaded: 'purple',
  'in progress': 'amber',
  'in-progress': 'amber',
  pending: 'amber',
  partial: 'amber',
  'under maintenance': 'amber',
  'out for delivery': 'indigo',
  loaded: 'indigo',
  'in transit': 'indigo',
  booked: 'blue',
  scheduled: 'blue',
  unpaid: 'rose',
  overdue: 'rose',
  cancelled: 'rose',
  rejected: 'rose',
  inactive: 'slate',
};

export function StatusBadge({
  status,
  variant,
}: {
  status?: string | null;
  variant?: keyof typeof BADGE_VARIANTS;
}) {
  const key = (status || '').toLowerCase().trim();
  const v = variant || STATUS_TO_VARIANT[key] || 'slate';
  const style = BADGE_VARIANTS[v];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border whitespace-nowrap ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
      {status || '-'}
    </span>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all ${className}`}
    >
      <Search size={15} className="text-gray-400 dark:text-slate-500 mr-2 shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ textTransform: 'none' }}
        className="flex-1 bg-transparent text-sm outline-none text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 min-w-0 !border-0 !p-0 !shadow-none focus:!ring-0"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="p-0.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md"
          aria-label="Clear"
        >
          <X size={14} className="text-gray-400" />
        </button>
      )}
    </div>
  );
}

export function FilterTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center bg-gray-100 dark:bg-slate-800 p-1 rounded-xl gap-0.5">
      {tabs.map((t) => {
        const isActive = t.id === active;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
              isActive
                ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm'
                : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
            }`}
          >
            <span>{t.label}</span>
            {t.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                    : 'bg-gray-200/70 text-gray-600 dark:bg-slate-700/70 dark:text-slate-400'
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
