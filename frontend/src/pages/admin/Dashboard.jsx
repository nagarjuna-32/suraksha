import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingCart,
  Truck,
  Boxes,
  AlertTriangle,
  Users,
  CreditCard,
  Plus,
  ArrowUpRight,
  Droplet,
  FileText,
  Clock,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import api from '../../services/api.js';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.getDashboardSummary();
      const reportsRes = await api.getReportsOverview();
      setData({ ...res, reports: reportsRes });
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const metrics = data?.metrics || {
    totalSalesToday: 0,
    totalOrdersToday: 0,
    productsDispatched: 0,
    availableStock: 0,
    pendingPayments: 0,
    totalCustomers: 0,
    lowStockAlerts: []
  };

  const recentInvoices = data?.recentInvoices || [];
  const recentDispatches = data?.recentDispatches || [];
  const recentPayments = data?.recentPayments || [];
  const reports = data?.reports || {};

  const COLORS = ['#0284c7', '#06b6d4', '#38bdf8', '#0ea5e9', '#6366f1', '#14b8a6'];

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-ocean-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-600">Syncing live plant operations data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner with Quick Actions */}
      <div className="bg-gradient-to-r from-ocean-950 via-ocean-900 to-ocean-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Manufacturing & Dispatch Control Active</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Manager'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Real-time status for packaged water bottling, dispatch routes, and customer accounts.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Link
            to="/admin/billing"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-ocean-950 font-bold text-xs shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Invoice</span>
          </Link>

          <Link
            to="/admin/dispatch"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
          >
            <Truck className="w-4 h-4 text-cyan-400" />
            <span>Create Dispatch</span>
          </Link>

          <Link
            to="/admin/inventory"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
          >
            <Boxes className="w-4 h-4 text-cyan-400" />
            <span>Stock-In</span>
          </Link>
        </div>
      </div>

      {/* Low Stock Alert Banner (If Any) */}
      {metrics.lowStockAlerts && metrics.lowStockAlerts.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <strong className="font-bold block text-sm">Low Stock Alert:</strong>
            <span>
              The following products are at or below safety threshold:
            </span>
            <div className="flex flex-wrap gap-2 mt-2">
              {metrics.lowStockAlerts.map((p) => (
                <span
                  key={p.id}
                  className="px-2.5 py-1 rounded-lg bg-amber-200/80 font-bold text-[11px] text-amber-900 border border-amber-300"
                >
                  {p.name} ({p.size}): {p.stock} units left (Threshold: {p.lowStockThreshold})
                </span>
              ))}
            </div>
          </div>
          <Link
            to="/admin/inventory"
            className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-semibold text-xs hover:bg-amber-700 shrink-0 transition-colors"
          >
            Replenish Stock
          </Link>
        </div>
      )}

      {/* 6 SUMMARY CARDS (Specified in Section 4) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Total Sales Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Sales Today</span>
            <div className="w-8 h-8 rounded-lg bg-ocean-50 text-ocean-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {formatCurrency(metrics.totalSalesToday)}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Active billing line</span>
          </div>
        </div>

        {/* Total Orders Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Orders Today</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {metrics.totalOrdersToday}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Billed invoices</div>
        </div>

        {/* Products Dispatched */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Dispatched</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {metrics.productsDispatched.toLocaleString()} <span className="text-xs text-slate-500 font-normal">units</span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Delivered to clients</div>
        </div>

        {/* Available Stock */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Available Stock</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {metrics.availableStock.toLocaleString()} <span className="text-xs text-slate-500 font-normal">units</span>
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">Across all bottle SKUs</div>
        </div>

        {/* Total Collections */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Collections</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-emerald-600">
            {formatCurrency(reports.totalCollected || metrics.totalSalesToday)}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">100% Paid • Zero Credit</div>
        </div>

        {/* Total Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Customers</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {metrics.totalCustomers}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Commercial accounts</div>
        </div>
      </div>

      {/* CHARTS SECTION (Daily Sales, Monthly Revenue, Product-wise Sales) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daily Sales & Revenue Trend (Area Chart) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Monthly Revenue & Collections Trend</h3>
              <p className="text-xs text-slate-500">Comparing gross billed value against collected payments</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
              FY 2025-26
            </span>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reports.monthlyData || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val) => formatCurrency(val)}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="sales" name="Billed Sales (₹)" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="collections" name="Collections (₹)" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product-wise Sales Breakdown (Donut Chart) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Product Sales Breakdown</h3>
            <p className="text-xs text-slate-500">Volume proportion by bottle size</p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reports.productStats || []}
                  dataKey="unitsBilled"
                  nameKey="size"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {(reports.productStats || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [`${val} units`, 'Volume']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100">
            {(reports.productStats || []).slice(0, 4).map((p, idx) => (
              <div key={p.id} className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                <span className="truncate text-slate-600">{p.size}: {p.unitsBilled} u</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RECENT ACTIVITIES (Invoices, Dispatches, Payments) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Latest Invoices */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Invoices</h3>
            <Link to="/admin/billing" className="text-xs text-ocean-600 hover:text-ocean-700 font-semibold">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentInvoices.map((inv) => (
              <div
                key={inv.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between hover:bg-slate-100/60 transition-colors"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">{inv.customerName}</div>
                  <div className="text-[11px] text-slate-500 font-mono">{inv.invoiceNumber} • {formatDate(inv.date)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-extrabold text-slate-900">{formatCurrency(inv.grandTotal)}</div>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusBadgeClass(inv.paymentStatus)}`}>
                    {inv.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Dispatches (CORE) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Dispatches</h3>
            <Link to="/admin/dispatch" className="text-xs text-ocean-600 hover:text-ocean-700 font-semibold">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentDispatches.map((dsp) => (
              <div
                key={dsp.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between hover:bg-slate-100/60 transition-colors"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">{dsp.customerName}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Truck className="w-3 h-3 text-cyan-600" />
                    <span>{dsp.vehicleNumber || 'Van Fleet'} • {dsp.driverName || 'Driver'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusBadgeClass(dsp.status)}`}>
                    {dsp.status}
                  </span>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">{dsp.dispatchNumber}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Collections</h3>
            <Link to="/admin/payments" className="text-xs text-ocean-600 hover:text-ocean-700 font-semibold">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentPayments.map((pay) => (
              <div
                key={pay.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between hover:bg-slate-100/60 transition-colors"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">{pay.customerName}</div>
                  <div className="text-[11px] text-slate-500">Method: {pay.paymentMethod}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-extrabold text-emerald-600">+{formatCurrency(pay.amount)}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{formatDate(pay.date)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
