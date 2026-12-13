import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Menu, Bell, Shield, AlertTriangle, CheckCircle2, Droplets } from 'lucide-react';

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, user, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Derive page title from path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Executive Operations Dashboard';
    if (path.includes('/products')) return 'Product & SKU Catalog';
    if (path.includes('/inventory')) return 'Inventory & Batch Stock Ledger';
    if (path.includes('/customers')) return 'Customer Directory & Accounts';
    if (path.includes('/billing')) return 'Sales Billing & Invoice Generator';
    if (path.includes('/dispatch')) return 'Dispatch & Logistics Control';
    if (path.includes('/payments')) return 'Payments & Collections Ledger';
    if (path.includes('/reports')) return 'Business Intelligence & Reports';
    if (path.includes('/staff')) return 'Staff Accounts & Permissions';
    if (path.includes('/settings')) return 'Enterprise Business Settings';
    return 'Management Portal';
  };

  return (
    <div className="lux-admin min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm h-16 flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                {getPageTitle()}
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Suraksha Bottling Plant & Distribution ERP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Demo prototype indicator badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
              <span>Interactive Prototype</span>
            </div>

            {/* Role indicator pill */}
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${
                isAdmin
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {user?.role} Role
            </span>
          </div>
        </header>

        {/* Demo banner reminder */}
        <div className="bg-gradient-to-r from-ocean-50 to-cyan-50 border-b border-cyan-100 px-4 py-2 text-xs text-ocean-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-cyan-600 shrink-0" />
            <span>
              <strong>Demonstration Environment:</strong> All stock movements, invoices, and dispatch calculations run in real time.
            </span>
          </div>
          <span className="text-[11px] text-ocean-600 hidden md:inline font-mono">
            Plant ID: AQ-MUM-01
          </span>
        </div>

        {/* Dynamic Route View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
