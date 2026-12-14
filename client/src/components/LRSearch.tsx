import { useState } from 'react';
import { Search, X, FileText, ImageIcon, XCircle } from 'lucide-react';
import { getHeaders } from '../api';
import { PageHeader, StatusBadge, btnPrimaryCls, cardCls, tableHeadRowCls, tableBodyCls, tableRowCls } from './ui';

const BASE = import.meta.env.VITE_API_URL || '/api';

interface LRRRecord {
  id: number;
  booking_no: string;
  created_at: string;
  consignor_name: string | null;
  consignee_name: string | null;
  from_location: string | null;
  to_location: string | null;
  status: string;
  loading_no: string | null;
  loading_date: string | null;
  receiving_no: string | null;
  receiving_date: string | null;
  warehouse_name: string | null;
  delivery_no: string | null;
  delivery_date: string | null;
  pod_photo: string | null;
}

export default function LRSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LRRRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [photoModal, setPhotoModal] = useState<string | null>(null);

  const search = async () => {
    const q = query.trim().toUpperCase();
    if (!q) return;
    setBusy(true);
    try {
      const res = await fetch(`${BASE}/lrr-search?q=${encodeURIComponent(q)}`, { headers: getHeaders() });
      setResults(await res.json());
    } catch {
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={Search}
        title="LRR Search"
        subtitle="Trace any LRR across loading, receiving, delivery, and POD records"
      />

      <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-1.5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 max-w-lg transition-all">
        <Search size={15} className="text-gray-400 shrink-0" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          placeholder="Search by LR#, consignor, consignee..."
          style={{ textTransform: 'uppercase' }}
          className="flex-1 bg-transparent text-sm outline-none text-gray-800 dark:text-slate-100 placeholder:text-gray-400 !border-0 !p-0 !shadow-none focus:!ring-0"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <X size={14} className="text-gray-400" />
          </button>
        )}
        <button onClick={search} disabled={busy || !query.trim()} className={`${btnPrimaryCls} py-1.5 px-3 text-xs`}>
          {busy ? '...' : 'Search'}
        </button>
      </div>

      {results.length === 0 && !busy && (
        <div className={`${cardCls} text-center py-16 text-xs text-gray-400 dark:text-slate-500`}>
          <FileText size={36} className="mx-auto mb-3 text-gray-300 dark:text-slate-700" />
          {query ? 'No LRRs found matching your query' : 'Enter an LR number, consignor, or consignee to search'}
        </div>
      )}

      {results.length > 0 && (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={tableHeadRowCls}>
                  <th className="text-left py-3 px-4 font-medium">LR #</th>
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">From → To</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Loading #</th>
                  <th className="text-left py-3 px-4 font-medium">Receiving #</th>
                  <th className="text-left py-3 px-4 font-medium">Delivery #</th>
                  <th className="text-center py-3 px-4 font-medium">POD</th>
                </tr>
              </thead>
              <tbody className={tableBodyCls}>
                {results.map((r) => (
                  <tr key={r.id} className={tableRowCls}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-gray-900 dark:text-slate-100">
                      {r.booking_no}
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400 tabular-nums">
                      {r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN') : '-'}
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300">
                      {r.from_location || '-'} → {r.to_location || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-600 dark:text-slate-300">{r.loading_no || '-'}</td>
                    <td className="py-3 px-4 text-xs text-gray-600 dark:text-slate-300">
                      {r.receiving_no ? (
                        <span>
                          <span className="font-mono">{r.receiving_no}</span>
                          {r.warehouse_name ? <span className="text-gray-400"> ({r.warehouse_name})</span> : ''}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-600 dark:text-slate-300">{r.delivery_no || '-'}</td>
                    <td className="py-3 px-4 text-center">
                      {r.pod_photo ? (
                        <button
                          onClick={() => setPhotoModal(r.pod_photo!)}
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                        >
                          <ImageIcon size={14} /> View
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300 dark:text-slate-600">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {photoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4" onClick={() => setPhotoModal(null)}>
          <div className="relative max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPhotoModal(null)}
              className="absolute -top-3 -right-3 bg-white dark:bg-slate-800 rounded-full p-1 shadow-md z-10 hover:bg-gray-100"
            >
              <XCircle size={20} className="text-gray-600 dark:text-slate-300" />
            </button>
            <img src={photoModal} alt="POD" className="w-full rounded-2xl shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
