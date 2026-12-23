const BASE = import.meta.env.VITE_API_URL || '/api';

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export { getHeaders };

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: getHeaders(),
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export const api = {
  dashboard: {
    get: () => request<any>('/dashboard'),
    activity: () => request<any[]>('/dashboard/activity'),
  },
  search: (q: string) => request<any[]>(`/search?q=${encodeURIComponent(q)}`),
  fleet: {
    list: () => request<any[]>('/fleet'),
  },
  vehicles: {
    list: (status?: string) => request<any[]>(`/vehicles${status ? `?status=${status}` : ''}`),
    get: (id: number) => request<any>(`/vehicles/${id}`),
    create: (data: any) => request<any>('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/vehicles/${id}`, { method: 'DELETE' }),
  },
  drivers: {
    list: (status?: string) => request<any[]>(`/drivers${status ? `?status=${status}` : ''}`),
    get: (id: number) => request<any>(`/drivers/${id}`),
    create: (data: any) => request<any>('/drivers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/drivers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/drivers/${id}`, { method: 'DELETE' }),
  },
  customers: {
    list: () => request<any[]>('/customers'),
    create: (data: any) => request<any>('/customers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  bookings: {
    list: (status?: string) => request<any[]>(`/bookings${status ? `?status=${status}` : ''}`),
    get: (id: number) => request<any>(`/bookings/${id}`),
    create: (data: any) => request<any>('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/bookings/${id}`, { method: 'DELETE' }),
  },
  fuel: {
    list: (vehicle_id?: number) => request<any[]>(`/fuel${vehicle_id ? `?vehicle_id=${vehicle_id}` : ''}`),
    summary: () => request<any[]>('/fuel/summary'),
    create: (data: any) => request<any>('/fuel', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/fuel/${id}`, { method: 'DELETE' }),
  },
  maintenance: {
    list: (vehicle_id?: number) => request<any[]>(`/maintenance${vehicle_id ? `?vehicle_id=${vehicle_id}` : ''}`),
    upcoming: () => request<any[]>('/maintenance/upcoming'),
    create: (data: any) => request<any>('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/maintenance/${id}`, { method: 'DELETE' }),
  },
  invoices: {
    list: (status?: string) => request<any[]>(`/invoices${status ? `?status=${status}` : ''}`),
    get: (id: number) => request<any>(`/invoices/${id}`),
    create: (data: any) => request<any>('/invoices', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/invoices/${id}`, { method: 'DELETE' }),
  },
  payments: {
    list: (params?: { party_type?: string; party_id?: number }) => {
      const q = new URLSearchParams();
      if (params?.party_type) q.set('party_type', params.party_type);
      if (params?.party_id) q.set('party_id', String(params.party_id));
      return request<any[]>(`/payments?${q}`);
    },
    create: (data: any) => request<any>('/payments', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/payments/${id}`, { method: 'DELETE' }),
  },
  loadings: {
    list: () => request<any[]>('/loadings'),
    get: (id: number) => request<any>(`/loadings/${id}`),
    create: (data: any) => request<any>('/loadings', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/loadings/${id}`, { method: 'DELETE' }),
    search: (q: string) => request<any[]>(`/loadings/search?q=${encodeURIComponent(q)}`),

  },
  warehouses: {
    list: () => request<any[]>('/warehouses'),
    create: (data: any) => request<any>('/warehouses', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/warehouses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/warehouses/${id}`, { method: 'DELETE' }),
  },
  cameras: {
    list: (whId: number) => request<any[]>(`/warehouses/${whId}/cameras`),
    create: (whId: number, data: any) => request<any>(`/warehouses/${whId}/cameras`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/warehouses/cameras/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/warehouses/cameras/${id}`, { method: 'DELETE' }),
  },
  deliveries: {
    list: () => request<any[]>('/deliveries'),
    get: (id: number) => request<any>(`/deliveries/${id}`),
    podSearch: (q: string) => request<any[]>(`/deliveries/pod/search?q=${encodeURIComponent(q)}`),
  },
  deliveryPersons: {
    list: (status?: string) => request<any[]>(`/delivery-persons${status ? `?status=${status}` : ''}`),
    get: (id: number) => request<any>(`/delivery-persons/${id}`),
    create: (data: any) => request<any>('/delivery-persons', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/delivery-persons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/delivery-persons/${id}`, { method: 'DELETE' }),
  },
  receivings: {
    list: () => request<any[]>('/receivings'),
    get: (id: number) => request<any>(`/receivings/${id}`),
    loads: (vehicle_id: number) => request<any>(`/receivings/loads?vehicle_id=${vehicle_id}`),
    create: (data: any) => request<any>('/receivings', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/receivings/${id}`, { method: 'DELETE' }),
  },
  expenses: {
    list: (params?: { category?: string; vehicle_id?: number }) => {
      const q = new URLSearchParams();
      if (params?.category) q.set('category', params.category);
      if (params?.vehicle_id) q.set('vehicle_id', String(params.vehicle_id));
      return request<any[]>(`/expenses?${q}`);
    },
    categories: () => request<any[]>('/expenses/categories'),
    create: (data: any) => request<any>('/expenses', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/expenses/${id}`, { method: 'DELETE' }),
  },
  whatsapp: {
    status: () => request<any>('/whatsapp/status'),
    sessions: () => request<any[]>('/whatsapp/sessions'),
    start: () => request<any>('/whatsapp/sessions/start', { method: 'POST' }),
    qr: () => request<any>('/whatsapp/sessions/qr'),
    sendText: (phone: string, text: string) => request<any>('/whatsapp/send-text', {
      method: 'POST',
      body: JSON.stringify({ phone, text }),
    }),
    sendInvoice: (id: number) => request<any>(`/whatsapp/send-invoice/${id}`, { method: 'POST' }),
    sendDelivery: (id: number) => request<any>(`/whatsapp/send-delivery/${id}`, { method: 'POST' }),
  },
  twoFactor: {
    status: () => request<any>('/auth/2fa/status'),
    enroll: () => request<any>('/auth/2fa/enroll', { method: 'POST' }),
    enable: (token: string) => request<any>('/auth/2fa/enable', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),
    disable: (password: string) => request<any>('/auth/2fa/disable', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
    login: (tempToken: string, otp?: string, backupCode?: string) => request<any>('/auth/2fa/login', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tempToken}` },
      body: JSON.stringify({ ...(otp ? { token: otp } : {}), ...(backupCode ? { backupCode } : {}) }),
    }),
  },
  companySettings: {
    get: () => request<any>('/company-settings'),
    update: (data: Record<string, string>) => request<any>('/company-settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    /** Map company_settings DB keys to bank info format used by print templates */
    mapToBankInfo: (settings: Record<string, string> | null | undefined): { accountName: string; accountNumber: string; ifscCode: string; branch: string } => ({
      accountName: settings?.bank_account_name || 'Planet Transport Pvt Ltd.',
      accountNumber: settings?.bank_account_number || '12345678901',
      ifscCode: settings?.bank_ifsc_code || 'SBIN0012345',
      branch: settings?.bank_branch || 'Tengpora, Srinagar',
    }),
  },
  quotations: {
    list: () => request<any[]>('/quotations'),
    get: (id: number) => request<any>(`/quotations/${id}`),
    create: (data: any) => request<any>('/quotations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/quotations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/quotations/${id}`, { method: 'DELETE' }),
  },
};
