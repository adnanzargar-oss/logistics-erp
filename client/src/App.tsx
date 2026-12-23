import { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import EditProfile from './components/EditProfile';
import { addNavigateListener } from './hooks/useNavigate';
import { ThemeProvider, useTheme } from './ThemeContext';
import { AuthProvider, useAuth } from './AuthContext';
import { ToastProvider } from './ToastContext';
import { Menu, ChevronDown, UserCircle, Database, Settings, LogOut, Moon, Sun, X } from 'lucide-react';
import Login from './components/Login';
import Users from './components/Users';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Fleet from './components/Fleet';
import Customers from './components/Customers';
import FuelTracking from './components/FuelTracking';
import Maintenance from './components/Maintenance';
import Invoices from './components/Invoices';
import Payments from './components/Payments';
import Expenses from './components/Expenses';
import Warehouses from './components/Warehouses';
import Loadings from './components/Loadings';
import Receivings from './components/Receivings';
import Deliveries from './components/Deliveries';
import Reports from './components/Reports';
import BarcodePrint from './components/BarcodePrint';
import Calendar from './components/Calendar';
import DataIO from './components/DataIO';
import POD from './components/POD';
import LRSearch from './components/LRSearch';

const PAGE_LABELS: Record<string, string> = {
  dashboard: 'Operations Dashboard',
  bookings: 'Bookings (LRR)',
  fleet: 'Fleet Overview',
  customers: 'Customers',
  warehouses: 'Warehouses',
  loadings: 'Loadings',
  receivings: 'Receivings',
  deliveries: 'Deliveries',
  pod: 'Proof of Delivery',
  fuel: 'Fuel Tracking',
  maintenance: 'Maintenance',
  invoices: 'Invoices',
  payments: 'Payments',
  expenses: 'Expenses',
  barcodes: 'Barcodes',
  calendar: 'Calendar',
  reports: 'Reports',
  'lr-search': 'LR Search',
  users: 'User Management',
  dataio: 'Data Import / Export',
};

function AppContent() {
  const { user, loading, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [page, setPage] = useState('dashboard');
  const [detailKey, setDetailKey] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const [buildStamp, setBuildStamp] = useState(() => {
    const now = new Date();
    return now.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  });

  const versionHistory = [
    { v: '1.0.0', date: '22 Dec 2026', notes: 'Initial release — Bookings, LRR, Dashboard, POD, WhatsApp integration, Dark mode, 2FA' },
    { v: '1.0.1', date: '23 Dec 2026', notes: 'Dark mode persistence, bank settings in Payments, IFSC/E-Way auto-capitalize, mobile form layouts' },
  ];

  useEffect(() => {
    const t = setInterval(() => {
      setBuildStamp(() => {
        const now = new Date();
        return now.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      });
    }, 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    return addNavigateListener((p, _id) => {
      setPage(p);
      setDetailKey((k) => k + 1);
    });
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const t = e.target as HTMLInputElement | HTMLTextAreaElement;
      if (
        t.autocapitalize !== 'none' &&
        ((t.tagName === 'INPUT' && (!t.type || t.type === 'text' || t.type === 'search' || t.type === 'tel')) ||
          t.tagName === 'TEXTAREA')
      ) {
        const orig = t.value;
        const tc = orig.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
        if (tc !== orig && tc.length > 0) {
          const proto = t.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement : window.HTMLInputElement;
          const setter = Object.getOwnPropertyDescriptor(proto.prototype, 'value')?.set;
          setter?.call(t, tc);
          t.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    };
    document.addEventListener('blur', handler, true);
    return () => document.removeEventListener('blur', handler, true);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 text-gray-500 dark:text-slate-400">
          <div className="animate-spin w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full" />
          <span className="text-sm font-medium">Loading PlanetERP...</span>
        </div>
      </div>
    );
  }

  if (!user) return <Login />;

  const allowedModules = user.role === 'super_admin' ? null : user.allowed_modules || {};

  const canAccess = (mod: string) => !allowedModules || mod in allowedModules;
  const modulePerms = (mod: string): string[] | null => {
    if (!allowedModules) return null;
    const p = allowedModules[mod];
    return p ? p.tabs : null;
  };
  const moduleActions = (mod: string): string[] | null => {
    if (!allowedModules) return null;
    const p = allowedModules[mod];
    return p ? p.actions : null;
  };

  const renderPage = () => {
    if (page === 'users') return allowedModules ? null : <Users />;
    if (page === 'dashboard') return <Dashboard key={`dash-${detailKey}`} />;
    if (!canAccess(page)) return <Dashboard key={`dash-${detailKey}`} />;
    switch (page) {
      case 'bookings':
        return <Bookings key={`book-${detailKey}`} tabs={modulePerms('bookings')} actions={moduleActions('bookings')} />;
      case 'loadings':
        return <Loadings key={`load-${detailKey}`} tabs={modulePerms('loadings')} actions={moduleActions('loadings')} />;
      case 'deliveries':
        return <Deliveries key={`del-${detailKey}`} tabs={modulePerms('deliveries')} actions={moduleActions('deliveries')} />;
      case 'pod':
        return <POD key={`pod-${detailKey}`} />;
      case 'lr-search':
        return <LRSearch key={`lr-${detailKey}`} />;
      default:
        return (
          <>
            {
              {
                fleet: <Fleet />,
                customers: <Customers />,
                fuel: <FuelTracking />,
                maintenance: <Maintenance />,
                invoices: <Invoices />,
                payments: <Payments />,
                expenses: <Expenses />,
                barcodes: <BarcodePrint />,
                calendar: <Calendar />,
                warehouses: <Warehouses />,
                receivings: <Receivings key={`recv-${detailKey}`} tabs={modulePerms('receivings')} />,
                reports: <Reports />,
                dataio: <DataIO />,
              }[page]
            }
          </>
        );
    }
  };

  return (
    <div className={`flex h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-gray-50 text-gray-900'}`}>
      <Sidebar
        current={page}
        onNavigate={setPage}
        mobileOpen={mobileMenu}
        onMobileClose={() => setMobileMenu(false)}
        allowedModules={allowedModules}
        theme={theme}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header
          className={`flex items-center justify-between px-4 sm:px-6 h-14 shrink-0 border-b backdrop-blur-md ${
            theme === 'dark'
              ? 'bg-slate-900/90 border-slate-800'
              : 'bg-white/90 border-gray-200/80'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenu(true)}
              className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 md:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} className="text-gray-600 dark:text-slate-300" />
            </button>
            <span className="text-xs font-medium text-gray-400 dark:text-slate-500 hidden sm:inline-flex items-center gap-1.5">
              <span>PlanetERP</span>
              <span>/</span>
              <span className="text-gray-700 dark:text-slate-200 font-semibold">{PAGE_LABELS[page] || page}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400 transition-colors"
            >
              {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
            </button>

            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold shadow-sm shadow-indigo-600/20">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-100' : 'text-gray-700'} hidden sm:block`}>
                  {user.username}
                </span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>

              {profileOpen && (
                <div
                  className={`absolute right-0 top-full mt-1.5 w-56 rounded-2xl shadow-xl border z-50 py-1.5 overflow-hidden animate-slide-in-right ${
                    theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'
                  }`}
                >
                  <div className="px-4 py-2.5 border-b border-gray-100 dark:border-slate-800">
                    <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-gray-900'}`}>
                      {user.username}
                    </p>
                    <p className="text-[11px] text-gray-400 dark:text-slate-400 capitalize">
                      {user.role.replace(/_/g, ' ')}
                    </p>
                  </div>
                  {!allowedModules && (
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setPage('users');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <UserCircle size={16} className="text-gray-400" /> Users
                    </button>
                  )}
                  {canAccess('dataio') && (
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setPage('dataio');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Database size={16} className="text-gray-400" /> Data Import/Export
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setEditProfileOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Settings size={16} className="text-gray-400" /> Edit Profile
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      toggle();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${
                      theme === 'dark' ? 'text-indigo-400' : 'text-gray-700'
                    }`}
                  >
                    {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-gray-400" />}
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                  </button>
                  <div className="border-t border-gray-100 dark:border-slate-800 mt-1 pt-1">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          <div className="p-3 sm:p-5 md:p-6 max-w-7xl mx-auto">{renderPage()}</div>
        </div>

        <footer
          className={`text-center text-[10px] py-1.5 border-t shrink-0 ${
            theme === 'dark'
              ? 'bg-slate-900 border-slate-800 text-slate-500'
              : 'bg-white border-gray-100 text-gray-400'
          }`}
          onClick={() => setVersionOpen(!versionOpen)}
          style={{ cursor: versionOpen ? 'pointer' : 'default' }}
        >
          <div className="flex items-center justify-center gap-2">
            <span>Software Developed by Solomon Adnan</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-semibold">| v1.0.1</span>
            <span className="text-gray-600 dark:text-slate-400">| Build {buildStamp}</span>
          </div>
          {versionOpen && (
            <div className="mt-1 px-2 text-[10px] border-t border-gray-200 dark:border-slate-800 pt-1 bg-gray-50 dark:bg-slate-800/50 rounded-b-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">Version History</span>
                <button
                  onClick={() => setVersionOpen(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-400"
                >
                  <X size={12} />
                </button>
              </div>
              {versionHistory.map((ver, i) => (
                <div key={i} className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-slate-800/50 last:border-0 last:pb-0">
                  <div className="flex justify-between">
                    <span className={`font-bold text-indigo-600 dark:text-indigo-400`}>v{ver.v}</span>
                    <span className="text-gray-500 dark:text-slate-500">{ver.date}</span>
                  </div>
                  <p className="text-[9px] text-gray-600 dark:text-slate-400 mt-0.5">{ver.notes}</p>
                </div>
              ))}
            </div>
          )}
        </footer>
      </main>
      {editProfileOpen && <EditProfile onClose={() => setEditProfileOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
