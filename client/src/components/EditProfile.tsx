import { useState } from 'react';
import { X, Moon, Sun } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { useToast } from '../ToastContext';
import { btnPrimaryCls, btnSecondaryCls, inputCls, labelCls } from './ui';

const BASE = import.meta.env.VITE_API_URL || '/api';

export default function EditProfile({ onClose }: { onClose: () => void }) {
  const { theme, toggle } = useTheme();
  const { success, error } = useToast();
  const dark = theme === 'dark';
  const token = localStorage.getItem('token');
  const [username, setUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [err, setErr] = useState('');

  const handleSave = async () => {
    setErr('');
    if (!currentPassword && !username && !newPassword) {
      error('No changes to save');
      return;
    }
    if (newPassword && !currentPassword) {
      error('Current password required to set new password');
      return;
    }
    const body: Record<string, string> = {};
    if (username) body.username = username;
    if (currentPassword) body.current_password = currentPassword;
    if (newPassword) body.new_password = newPassword;
    const res = await fetch(`${BASE}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const d = await res.json();
      error(d.error || 'Failed to update profile');
      return;
    }
    success('Profile updated successfully');
    setTimeout(onClose, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4" onClick={onClose}>
      <div
        className="modal-content bg-white dark:bg-slate-900 dark:text-slate-100 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-2xl w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">Edit Profile</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          <div>
            <label className={labelCls}>New Username (leave blank to keep)</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="New username"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>New Password (leave blank to keep)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-between pt-1 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800">
            <span className="text-xs font-medium text-gray-600 dark:text-slate-300">Appearance</span>
            <button
              onClick={toggle}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                dark ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-700 shadow-sm'
              }`}
            >
              {dark ? <Moon size={13} /> : <Sun size={13} className="text-amber-500" />}
              <span>{dark ? 'Dark' : 'Light'}</span>
            </button>
          </div>

          {err && <p className="text-xs text-rose-600 dark:text-rose-400">{err}</p>}

          <div className="flex gap-2.5 pt-2">
            <button onClick={onClose} className={`${btnSecondaryCls} flex-1`}>
              Cancel
            </button>
            <button onClick={handleSave} className={`${btnPrimaryCls} flex-1`}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
