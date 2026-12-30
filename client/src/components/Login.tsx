import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { Search, X, LogIn, Check, ImageIcon, XCircle, Phone, Lock, RefreshCw } from 'lucide-react';
import bgImage from '../assets/bg.webp';
import { StatusBadge, btnPrimaryCls, inputCls } from './ui';

const BASE = import.meta.env.VITE_API_URL || '/api';

const stageLabels: Record<string, string> = {
  clipboard: 'Booked',
  package: 'Loaded',
  inbox: 'Received at Hub',
  truck: 'Out for Delivery',
  check: 'Delivered',
};

export default function Login() {
  const { login, verify2fa } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lrr, setLrr] = useState('');
  const [trackResult, setTrackResult] = useState<any>(null);
  const [trackError, setTrackError] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [photoModal, setPhotoModal] = useState<string | null>(null);
  // 2FA state
  const [show2fa, setShow2fa] = useState(false);
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [backupCode, setBackupCode] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await login(username, password);
      if (result.twoFactorRequired) {
        setTempToken((window as any).localStorage.getItem('temp_token') || null);
        setShow2fa(true);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handle2faSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOtpBusy(true);
    try {
      await verify2fa(tempToken!, otp.trim() || undefined, backupCode.trim() || undefined);
      setShow2fa(false);
      setOtp('');
      setBackupCode('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setOtpBusy(false);
    }
  };

  const track = async () => {
    const q = lrr.trim().toUpperCase();
    if (!q) return;
    setTrackBusy(true);
    setTrackError('');
    setTrackResult(null);
    try {
      const res = await fetch(`${BASE}/track/${encodeURIComponent(q)}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'LRR not found' }));
        throw new Error(err.error);
      }
      setTrackResult(await res.json());
    } catch (err: any) {
      setTrackError(err.message);
    } finally {
      setTrackBusy(false);
    }
  };

  // If coming back with a temp token already stored (e.g. refresh mid-2FA), show 2FA screen
  const storedTemp = (window as any).localStorage.getItem('temp_token');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img src={bgImage} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="flex flex-col items-center mb-6">
          <svg
            viewBox="0 0 468.62 308.07"
            className="w-24 h-auto mb-3 shrink-0 overflow-visible drop-shadow-lg"
            xmlns="http://www.w3.org/2000/svg"
            stroke="white"
            strokeWidth={4}
          >
            <path fill="#ef453c" d="M204.18,163.65c21.38,24.62-15.53,62.07-32.17,29.03-14.83-.59-95.46-16.1-64.28-36.02,21.86,5.71,42.78,17.49,65.73,17.49,0-.19-.01-.39-.02-.58-10.93-3.18-81.37-12.81-61.44-28.05-31.28-12.46-79.7-55.6-22.06-70.16-31.1-1.69-110.39,8.25-73.7,53.75,15.36,18.78,38.28,31.83,59.47,43.55,15,4.77,10.99,24.08,18.13,35.66,8.79,22.99,24.43,45.98,44.43,60.52,2.98,4.08,8.62,8.62,13.24,9.9,60.77,44.39,153.5,29.63,200.41-28.35-22.43-3.02-44-7.63-65.81-13.18,80.28,9.01,280.12-7.83,112.46-94.04,67.56,68.06-90.76,54.84-125.67,47.1.05,9.9-50.1.38-61.18,2.07-4.85-6.15,7.38-25.8-7.54-28.69ZM384.85,123.81C357.69-25.47,140.95-41.62,93.69,101.82c.61,3.17-5.24,4.51-1.38,7,9.21,5.65,19.63,15.34,29.75,17.09,27.37-16.04,59.22-7.19,87.79.38,2.78-6.71,5.54-13.37,8.4-20.27-32.96-4.77-80.02-8.3-18.3-28.69,29.36-7.78,60.45.39,89.34,7.12,12.32,15.97-24.52,95.41-1.41,90.6,25.89-106.78-8.36-110.72,96.98-51.24ZM140.3,159.38c5.43-20.2,10.72-21.22-12.53-25.83-6.58-2.1-5.93,9.46-8.64,13.48-4.76,10.27,14.8,8.25,21.17,12.36ZM235.79,132.05c6.24-.95,4.53-15.02,7.61-20.62-2.49-3.49-16.04-6.4-18.28-.63-6.74,21.67-12.66,16.33,10.68,21.25ZM195.9,174.31c-5.08,4.63-7.12,12.65-3.31,19.31,11.39,7.55,17.62-24.24,3.31-19.31ZM363.57,169.58c0-.19.01-.37.02-.56-74.01-8.8-74.42,6.46-.02.56ZM310.6,156.75c17.77,1.08,34.62,1.35,51.97,2.72-10.91-.92-48.76-14.53-51.97-2.72ZM362.57,149.68c0-.19.01-.4.15-.6-63.25-20.67-66.13-6.53-.15.6ZM362.37,138.24c.1-.24.21-.47.31-.71-58.85-24-62.7-12.29-.31.71ZM320.79,111.9c10.24,3.66,22.28,9.45,32.54,10.67-5.36-2.2-32.29-20.07-32.54-10.67Z" />
            <path fill="#2c2660" d="M316.71,195.75c56.09,3.79,132.62-1.53,81.87-52.57,167.77,86.27-32.39,103.03-112.46,94.04,21.81,5.54,43.38,10.16,65.81,13.18-46.91,57.98-139.65,72.74-200.41,28.35-4.62-1.27-10.26-5.81-13.24-9.9-20-14.53-35.64-37.53-44.43-60.51-7.13-11.58-3.13-30.9-18.12-35.66-21.19-11.73-44.12-24.77-59.48-43.55-36.66-45.51,42.57-55.41,73.7-53.75-57.67,14.58-9.19,57.7,22.06,70.16-19.92,15.22,50.4,24.85,61.44,28.05,0,.19.01.39.02.58-22.96,0-43.87-11.79-65.73-17.49-31.12,19.93,49.3,35.4,64.28,36.02,16.68,33.06,53.53-4.46,32.18-29.03,14.92,2.92,2.69,22.52,7.53,28.68,10.98-1.64,61.52,7.78,61.19-2.06,8.68,1.93,25.11,4.21,43.8,5.48" />
          </svg>
          <h1 className="text-2xl font-bold text-white tracking-tight">Planet Transport Pvt Ltd.</h1>
          <p className="text-sm text-white/80 mt-0.5">Tengpora, Bypass Batamaloo, Srinagar, J&K</p>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 dark:border-slate-800 overflow-hidden">
          {/* 2FA Verification Step */}
          {show2fa && tempToken && (
            <div className="p-5">
              <h2 className="text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                Two-Factor Authentication
              </h2>
              <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">
                Enter the 6-digit code from your authenticator app, or use a backup code.
              </p>
              {error && (
                <div className="bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/60 mb-3">
                  {error}
                </div>
              )}
              <form onSubmit={handle2faSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className={inputCls}
                    placeholder="6-digit code"
                    maxLength={6}
                    autoComplete="off"
                    style={{ textTransform: 'none' }}
                  />
                  <input
                    type="text"
                    value={backupCode}
                    onChange={(e) => setBackupCode(e.target.value.replace(/\W/g, '').toUpperCase().slice(0, 8))}
                    className={inputCls}
                    placeholder="Backup code"
                    maxLength={8}
                    autoComplete="off"
                    style={{ textTransform: 'none' }}
                  />
                </div>
                <button type="submit" disabled={otpBusy || (!otp.trim() && !backupCode.trim())} className={`${btnPrimaryCls} w-full py-2.5`}>
                  <Lock size={15} /> {otpBusy ? 'Verifying...' : 'Verify'}
                </button>
                <p className="text-[11px] text-gray-500 dark:text-slate-400 text-center">
                  Lost your device? Use a backup code. Each code works once.
                </p>
              </form>
            </div>
          )}

          {!show2fa && (
            <>
              {/* Track Consignment */}
              <div className="p-5">
                <h2 className="text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Track Consignment
                </h2>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                  <Search size={15} className="text-gray-400 shrink-0" />
                  <input
                    value={lrr}
                    onChange={(e) => setLrr(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && track()}
                    placeholder="Enter LRR number"
                    style={{ textTransform: 'uppercase' }}
                    className="flex-1 bg-transparent text-sm outline-none text-gray-800 dark:text-slate-100 placeholder:text-gray-400 !border-0 !p-0 !shadow-none focus:!ring-0"
                  />
                  {lrr && (
                    <button
                      onClick={() => {
                        setLrr('');
                        setTrackResult(null);
                        setTrackError('');
                      }}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg"
                    >
                      <X size={14} className="text-gray-400" />
                    </button>
                  )}
                  <button
                    onClick={track}
                    disabled={trackBusy || !lrr.trim()}
                    className="btn-press bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 shrink-0 shadow-sm shadow-indigo-600/20"
                  >
                    {trackBusy ? '...' : 'Track'}
                  </button>
                </div>

                {trackError && (
                  <p className="mt-3 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 rounded-xl">
                    {trackError}
                  </p>
                )}

                {trackResult && (
                  <div className="mt-4 p-3.5 rounded-xl bg-gray-50/80 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">LRR</p>
                        <p className="text-sm font-mono font-bold text-gray-900 dark:text-slate-100">
                          {trackResult.booking.booking_no}
                        </p>
                      </div>
                      <StatusBadge status={trackResult.booking.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                      <div>
                        <span className="text-gray-400">From:</span>{' '}
                        <span className="font-medium text-gray-800 dark:text-slate-200">
                          {trackResult.booking.from_location || trackResult.booking.pickup_location || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">To:</span>{' '}
                        <span className="font-medium text-gray-800 dark:text-slate-200">
                          {trackResult.booking.to_location || trackResult.booking.delivery_location || '-'}
                        </span>
                      </div>
                    </div>

                    <div className="relative mt-3">
                      <div className="absolute left-[10px] top-2 bottom-2 w-0.5 bg-gray-200 dark:bg-slate-700" />
                      {trackResult.stages.map((stage: any, i: number) => {
                        const isDone = stage.done;
                        return (
                          <div key={i} className="flex items-start gap-3 pb-3.5 last:pb-0 relative">
                            <div
                              className={`w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 z-10 ${
                                isDone
                                  ? 'bg-emerald-500 text-white shadow-sm'
                                  : 'bg-gray-200 dark:bg-slate-700 text-gray-400'
                              }`}
                            >
                              {isDone ? <Check size={12} strokeWidth={3} /> : <div className="w-2 h-2 rounded-full bg-gray-400" />}
                            </div>
                            <div className="text-xs leading-5">
                              <span className={`font-medium ${isDone ? 'text-gray-900 dark:text-slate-100' : 'text-gray-400'}`}>
                                {stageLabels[stage.icon] || stage.label}
                              </span>
                              {stage.warehouse && <span className="text-gray-400 ml-1">- {stage.warehouse}</span>}
                              {stage.date && <span className="text-gray-400 ml-2 tabular-nums">{stage.date}</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {trackResult.pod_photo && (
                      <button
                        onClick={() => setPhotoModal(trackResult.pod_photo)}
                        className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium mt-2"
                      >
                        <ImageIcon size={14} /> View POD Photo
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="h-px bg-gray-100 dark:bg-slate-800" />

              {/* Employee Login */}
              <div className="p-5">
                <h2 className="text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Employee Login
                </h2>
                <form onSubmit={handleSubmit} className="space-y-3">
                  {error && (
                    <div className="bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/60">
                      {error}
                    </div>
                  )}
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={inputCls}
                    placeholder="Username"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    style={{ textTransform: 'none' }}
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputCls}
                    placeholder="Password"
                    required
                    autoComplete="current-password"
                  />
                  <button type="submit" disabled={busy} className={`${btnPrimaryCls} w-full py-2.5`}>
                    <LogIn size={15} /> {busy ? 'Logging in...' : 'Log in'}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-[11px] text-white/60 mt-4">Planet Transport Pvt Ltd &mdash; Logistics ERP</p>
      </div>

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
