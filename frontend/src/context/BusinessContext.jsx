import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const BusinessContext = createContext();

export const BusinessProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    companyName: 'Suraksha Beverages & Packaged Drinking Water',
    tradeName: 'Suraksha India Pvt Ltd',
    tagline: 'Pure Water. Trusted Quality. Every Drop Matters.',
    phone: '+91 98765 43210',
    email: 'contact@surakshabeverages.demo',
    address: 'Plot 42, Crystal Springs Industrial Corridor, Sector 9, Mumbai, Maharashtra 400705',
    currency: '₹',
    taxRateDefault: 18.0,
    invoicePrefix: 'INV-2026-',
    dispatchPrefix: 'DSP-2026-'
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    api.getSettings()
      .then((data) => {
        if (data) setSettings(data);
      })
      .catch((err) => console.log('Using default settings cache:', err.message));
  }, []);

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshSettings = async () => {
    try {
      const data = await api.getSettings();
      if (data) setSettings(data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <BusinessContext.Provider
      value={{
        settings,
        refreshSettings,
        showToast,
        toasts
      }}
    >
      {children}
      {/* Toast Alert Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-xl border text-sm font-medium transition-all transform animate-float ${
              toast.type === 'error'
                ? 'bg-rose-900/95 text-white border-rose-700 shadow-rose-900/20'
                : toast.type === 'info'
                ? 'bg-sky-900/95 text-white border-sky-700 shadow-sky-900/20'
                : 'bg-emerald-900/95 text-white border-emerald-700 shadow-emerald-900/20'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-3 text-white/70 hover:text-white"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => useContext(BusinessContext);
export default BusinessContext;
