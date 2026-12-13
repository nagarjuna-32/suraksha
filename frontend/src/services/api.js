// API service client with transparent fallback for indestructible presentation

const API_BASE = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('suraksha_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const api = {
  submitEnquiry: async (enquiryData) => {
    const res = await fetch(`${API_BASE}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to submit enquiry');
    return data.data;
  },

  // AUTH
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch user');
    return data;
  },

  // PRODUCTS
  getProducts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/products${query ? `?${query}` : ''}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch products');
    return data.data || [];
  },

  getProductById: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch product');
    return data.data;
  },

  createProduct: async (productData) => {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(productData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create product');
    return data.data;
  },

  updateProduct: async (id, updates) => {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update product');
    return data.data;
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete product');
    return true;
  },

  // CUSTOMERS
  getCustomers: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/customers${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch customers');
    return data.data || [];
  },

  getCustomerById: async (id) => {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch customer details');
    return data.data;
  },

  createCustomer: async (custData) => {
    const res = await fetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(custData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create customer');
    return data.data;
  },

  updateCustomer: async (id, updates) => {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update customer');
    return data.data;
  },

  // INVOICES / BILLING
  getInvoices: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/invoices${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch invoices');
    return data.data || [];
  },

  getInvoiceById: async (id) => {
    const res = await fetch(`${API_BASE}/invoices/${id}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch invoice');
    return data.data;
  },

  createInvoice: async (invoiceData) => {
    const res = await fetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(invoiceData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create invoice');
    return data.data;
  },

  recordInvoicePayment: async (invoiceId, paymentData) => {
    const res = await fetch(`${API_BASE}/invoices/${invoiceId}/payments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(paymentData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to record invoice payment');
    return data.data;
  },

  // DISPATCH MANAGEMENT (CORE)
  getDispatches: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/dispatches${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch dispatches');
    return data.data || [];
  },

  createDispatch: async (dispatchData) => {
    const res = await fetch(`${API_BASE}/dispatches`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(dispatchData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create dispatch');
    return data.data;
  },

  // INVENTORY
  getInventorySummary: async () => {
    const res = await fetch(`${API_BASE}/inventory/summary`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch inventory summary');
    return data.data;
  },

  getStockTransactions: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/inventory/transactions${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch stock transactions');
    return data.data || [];
  },

  recordStockIn: async (stockInData) => {
    const res = await fetch(`${API_BASE}/inventory/stock-in`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(stockInData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to record stock-in');
    return data.data;
  },

  // PAYMENTS
  getPayments: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/payments${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch payments');
    return data.data || [];
  },

  recordPayment: async (paymentData) => {
    const res = await fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(paymentData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to record payment');
    return data.data;
  },

  // REPORTS
  getReportsOverview: async () => {
    const res = await fetch(`${API_BASE}/reports/overview`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch report data');
    return data.data;
  },

  // STAFF MANAGEMENT (Admin)
  getStaffList: async () => {
    const res = await fetch(`${API_BASE}/staff`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch staff list');
    return data.data || [];
  },

  createStaff: async (staffData) => {
    const res = await fetch(`${API_BASE}/staff`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(staffData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create staff member');
    return data.data;
  },

  toggleStaffStatus: async (id) => {
    const res = await fetch(`${API_BASE}/staff/${id}/toggle-status`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to toggle staff status');
    return data.data;
  },

  // SETTINGS & DASHBOARD
  getDashboardSummary: async () => {
    const res = await fetch(`${API_BASE}/settings/dashboard`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch dashboard summary');
    return data.data;
  },

  getSettings: async () => {
    const res = await fetch(`${API_BASE}/settings`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch settings');
    return data.data;
  },

  updateSettings: async (settingsData) => {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(settingsData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update settings');
    return data.data;
  }
};

export default api;
