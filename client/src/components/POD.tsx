import { useState, useRef } from 'react';
import { Camera, Scan, CheckSquare, ClipboardCheck, Loader2, Barcode } from 'lucide-react';
import { api, getHeaders } from '../api';
import { useToast } from '../ToastContext';
import Modal from './Modal';
import {
  PageHeader,
  StatusBadge,
  btnPrimaryCls,
  btnSecondaryCls,
  btnDangerCls,
  cardCls,
  inputCls,
  labelCls,
} from './ui';

export default function POD() {
  const [podSearch, setPodSearch] = useState('');
  const [podResults, setPodResults] = useState<any[]>([]);
  const [podSelected, setPodSelected] = useState<Record<number, string>>({});
  const [podSubmitting, setPodSubmitting] = useState(false);
  const [viewPhoto, setViewPhoto] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileKeys, setFileKeys] = useState<Record<number, number>>({});
  const [scannerOpen, setScannerOpen] = useState(false);
  const scannerRef = useRef<any>(null);
  const searchTimer = useRef<any>(null);
  const { success } = useToast();

  const search = async (q?: string) => {
    const term = q ?? podSearch;
    if (!term.trim()) return;
    setLoading(true);
    setMsg('');
    try {
      const r = await api.deliveries.podSearch(term);
      setPodResults(Array.isArray(r) ? r : []);
    } catch (err: any) {
      setPodResults([]);
      setMsg('');
      alert(err.message || 'POD search failed. Please log in and try again.');
    } finally {
      setLoading(false);
    }
  };

  const capturePhoto = (bookingId: number, file: File) => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const maxW = 1024;
      const maxH = 768;
      let w = img.width;
      let h = img.height;
      if (w > maxW || h > maxH) {
        const r = Math.min(maxW / w, maxH / h);
        w *= r;
        h *= r;
      }
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      setPodSelected((prev) => ({ ...prev, [bookingId]: c.toDataURL('image/jpeg', 0.7) }));
      setFileKeys((prev) => ({ ...prev, [bookingId]: (prev[bookingId] || 0) + 1 }));
    };
    img.src = URL.createObjectURL(file);
  };

  const removePhoto = (bookingId: number) => {
    setPodSelected((prev) => {
      const n = { ...prev };
      delete n[bookingId];
      return n;
    });
  };

  const startScanner = async () => {
    setScannerOpen(true);
    setTimeout(async () => {
      const el = document.getElementById('barcode-scanner');
      if (!el) return;
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('barcode-scanner');
      scannerRef.current = scanner;
      scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 100 } },
          (text: string) => {
            stopScanner();
            setPodSearch(text);
            setTimeout(() => {
              const btn = document.querySelector<HTMLButtonElement>('[data-pod-search]');
              btn?.click();
            }, 100);
          },
          () => {}
        )
        .catch(() => {});
    }, 300);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {}
      try {
        scannerRef.current.clear();
      } catch {}
      scannerRef.current = null;
    }
    setScannerOpen(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        icon={ClipboardCheck}
        title="Proof of Delivery"
        subtitle="Scan or search active deliveries and attach signed POD photos"
      />

      {msg && (
        <div className="px-4 py-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckSquare size={16} /> {msg}
        </div>
      )}

      <div className={`${cardCls} p-5 space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
          <div className="flex-1">
            <label className={labelCls}>Scan barcode or type Delivery/LR number</label>
            <div className="relative">
              <Scan size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. DLV-... or PT-..."
                value={podSearch}
                onChange={(e) => {
                  const v = e.target.value;
                  setPodSearch(v);
                  if (searchTimer.current) clearTimeout(searchTimer.current);
                  if (v.trim()) {
                    searchTimer.current = setTimeout(() => search(v), 300);
                  } else {
                    setPodResults([]);
                  }
                }}
                className={`${inputCls} pl-9`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={startScanner} className={btnSecondaryCls} title="Scan barcode">
              <Barcode size={15} /> Scan
            </button>
            <button onClick={() => search()} data-pod-search disabled={loading} className={btnPrimaryCls}>
              <Scan size={15} /> {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>

        {podResults.length === 0 && podSearch && !loading && (
          <p className="text-xs text-gray-400 dark:text-slate-500 text-center py-8 border border-dashed border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50/50 dark:bg-slate-800/30">
            No out-for-delivery deliveries found
          </p>
        )}

        {podResults.map((del) => (
          <div key={del.id} className="border border-gray-100 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="bg-gray-50/70 dark:bg-slate-800/60 px-4 py-3 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs sm:text-sm flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-gray-900 dark:text-slate-100">{del.delivery_no}</span>
                <span className="text-gray-300 dark:text-slate-700">|</span>
                <span className="text-gray-600 dark:text-slate-300">{del.delivery_person_name || '-'}</span>
                <span className="text-gray-300 dark:text-slate-700">•</span>
                <span className="text-gray-500 dark:text-slate-400 text-xs">
                  {del.delivery_date ? new Date(del.delivery_date).toLocaleDateString('en-IN') : '-'}
                </span>
              </div>
              <StatusBadge status={`${del.bookings?.length || 0} LRs`} variant="amber" />
            </div>

            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {(del.bookings || []).map((b: any) => {
                const hasPhoto = !!podSelected[b.id];
                const photoData = podSelected[b.id];
                return (
                  <div
                    key={b.id}
                    className={`flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3.5 transition-colors ${
                      hasPhoto ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : 'hover:bg-gray-50/70 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-xs font-bold text-gray-900 dark:text-slate-100">{b.booking_no}</p>
                      <p className="text-xs text-gray-600 dark:text-slate-300 truncate mt-0.5">
                        {b.consignee_name || '-'} {b.consignee_contact ? `• ${b.consignee_contact}` : ''}
                      </p>
                      <p className="text-[11px] text-gray-400 dark:text-slate-500 truncate">{b.consignee_address || '-'}</p>
                      <p className="text-[11px] text-gray-400 dark:text-slate-500">
                        {b.from_location || '-'} → {b.to_location || '-'} {b.num_bags ? `• ${b.num_bags} nags` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {hasPhoto && (
                        <img
                          src={photoData}
                          alt="POD"
                          className="w-10 h-10 rounded-xl object-cover border border-gray-200 dark:border-slate-700 shrink-0"
                        />
                      )}
                      <label
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                          hasPhoto
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Camera size={13} />
                        Camera
                        <input
                          key={`cam-${fileKeys[b.id] || 0}`}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) capturePhoto(b.id, f);
                          }}
                        />
                      </label>
                      <label
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                          hasPhoto
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Camera size={13} />
                        Upload
                        <input
                          key={`up-${fileKeys[b.id] || 0}`}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) capturePhoto(b.id, f);
                          }}
                        />
                      </label>
                      {hasPhoto && (
                        <>
                          <button
                            onClick={() => setViewPhoto(photoData)}
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-1"
                          >
                            View
                          </button>
                          <button
                            onClick={() => removePhoto(b.id)}
                            className="text-xs font-medium text-rose-500 hover:underline px-2 py-1"
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {del.bookings?.some((b: any) => podSelected[b.id]) && (
              <div className="px-4 py-3 bg-gray-50/70 dark:bg-slate-800/60 border-t border-gray-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={async () => {
                    if (podSubmitting) return;
                    setPodSubmitting(true);
                    setMsg('');
                    const bookingIds = Object.keys(podSelected).map(Number);
                    const res = await fetch(`/api/deliveries/${del.id}/confirm`, {
                      method: 'PUT',
                      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
                      body: JSON.stringify({ delivered_ids: bookingIds, pod_photos: podSelected }),
                    });
                    if (res.ok) {
                      await res.json();
                      success(`${Object.keys(podSelected).length} LR(s) marked as delivered successfully`);
                      const remaining = (del.bookings || []).filter((b: any) => !podSelected[b.id]);
                      if (remaining.length === 0) {
                        setPodResults((prev) => prev.filter((d) => d.id !== del.id));
                      }
                      setPodSelected({});
                    } else {
                      const err = await res.json().catch(() => ({ error: 'Failed to confirm delivery' }));
                      setMsg('');
                      alert(err.error || 'Failed to confirm delivery');
                    }
                    setPodSubmitting(false);
                  }}
                  disabled={podSubmitting}
                  className="btn-press inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-emerald-600/20 disabled:opacity-50"
                >
                  {podSubmitting ? <Loader2 size={15} className="animate-spin" /> : <CheckSquare size={15} />}
                  {podSubmitting ? 'Submitting...' : `Mark ${Object.keys(podSelected).length} LR(s) Delivered`}
                </button>
              </div>
            )}
          </div>
        ))}

        {podResults.length > 0 && (
          <div className="text-center pt-1">
            <button
              onClick={() => {
                setPodResults([]);
                setPodSearch('');
                setPodSelected({});
                setMsg('');
              }}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 font-medium"
            >
              Clear results
            </button>
          </div>
        )}
      </div>

      {viewPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4" onClick={() => setViewPhoto(null)}>
          <div className="relative max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setViewPhoto(null)}
              className="absolute -top-9 right-0 text-white/80 hover:text-white text-xs font-medium bg-slate-900/70 px-3 py-1 rounded-full"
            >
              Close
            </button>
            <img src={viewPhoto} alt="POD" className="w-full rounded-2xl shadow-2xl" />
          </div>
        </div>
      )}

      <Modal open={scannerOpen} onClose={stopScanner} title="Scan Barcode">
        <div className="flex flex-col items-center gap-3">
          <div id="barcode-scanner" className="w-full max-w-sm aspect-[3/2] bg-slate-950 rounded-xl overflow-hidden" />
          <p className="text-xs text-gray-500 dark:text-slate-400">Point camera at the barcode on the LRR</p>
          <button onClick={stopScanner} className={btnDangerCls}>
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}
