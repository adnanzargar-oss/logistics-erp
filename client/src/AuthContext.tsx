import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ModulePermissions } from './permissions';
import { api } from './api';

const BASE = import.meta.env.VITE_API_URL || '/api';

type User = {
  id: number;
  username: string;
  role: string;
  allowed_modules: ModulePermissions;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<{ twoFactorRequired?: boolean }>;
  verify2fa: (tempToken: string, otp?: string, backupCode?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch(`${BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error('Invalid token');
          return res.json();
        })
        .then((u) => setUser(u))
        .catch(() => { localStorage.removeItem('token'); setToken(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (username: string, password: string) => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(err.error);
    }
    const data = await res.json();

    // 2FA required: server returns two_factor_required + temp_token instead of full token
    if (data.two_factor_required) {
      localStorage.setItem('temp_token', data.temp_token);
      return { twoFactorRequired: true };
    }

    localStorage.setItem('token', data.token);
    localStorage.removeItem('temp_token');
    setToken(data.token);
    setUser(data.user);
    return {};
  };

  const verify2fa = async (tempToken: string, otp?: string, backupCode?: string) => {
    const res = await api.twoFactor.login(tempToken, otp, backupCode);
    localStorage.removeItem('temp_token');
    localStorage.setItem('token', res.token);
    setToken(res.token);
    // Fetch user profile
    const me = await fetch(`${BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${res.token}` },
    });
    if (!me.ok) throw new Error('Failed to fetch profile');
    setUser(await me.json());
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('temp_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, verify2fa, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
