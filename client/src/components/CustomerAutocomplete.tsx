import { useState, useRef, useEffect } from 'react';
import { Customer } from '../types';
import { ChevronDown } from 'lucide-react';
import { inputCls } from './ui';

interface Props {
  customers: Customer[];
  value: string;
  onChange: (val: string) => void;
  onSelect: (customer: Customer) => void;
  placeholder?: string;
}

export default function CustomerAutocomplete({ customers, value, onChange, onSelect, placeholder }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = value.trim()
    ? customers.filter((c) => c.name.toLowerCase().includes(value.toLowerCase()))
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder || 'Type name...'}
          className={`${inputCls} py-1.5 text-xs pr-8`}
        />
        <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-800">
          {filtered.map((c) => (
            <div
              key={c.id}
              onMouseDown={() => {
                onChange(c.name);
                onSelect(c);
                setOpen(false);
              }}
              className="px-3 py-2 text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer transition-colors"
            >
              <div className="font-semibold text-gray-900 dark:text-slate-100">{c.name}</div>
              <div className="text-[11px] text-gray-400 dark:text-slate-400">
                {c.company || ''} {c.gstin ? `GST: ${c.gstin}` : ''} {c.phone ? `| ${c.phone}` : ''}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
