import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  Filter,
  TrendingUp,
  CreditCard,
  Truck,
  Boxes,
  Users,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import api from '../../services/api.js';
import { formatCurrency } from '../../utils/formatters.js';
import { useBusiness } from '../../context/BusinessContext.jsx';

export const ReportsAdmin = () => {
  const { showToast } = useBusiness();
  const [reportsData, setReportsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await api.getReportsOverview();
      setReportsData(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = (reportType) => {
    window.open(`/api/reports/export/${reportType}`, '_blank');
    showToast(`Exporting ${reportType} report to CSV...`);
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500 space-y-3">
        <div className="w-10 h-10 border-4 border-ocean-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold">Generating business analytics...</p>
      </div>
    );
  }

  const {
    totalGrossSales = 0,
    totalCollected = 0,
    totalOutstanding = 0,
    productStats = [],
    customerStats = [],
    dailySales = [],
    monthlyData = []
  } = reportsData || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Business Intelligence & Financial Reports</h2>
          <p className="text-xs text-slate-500">
            Distinguishing gross sales, cash collections, physical dispatches, and outstanding customer receivables.
          </p>
        </div>

        {/* CSV Export Dropdown / Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV('products')}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-ocean-600" />
            <span>Product Sales CSV</span>
          </button>
          <button
            onClick={() => handleExportCSV('invoices')}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-ocean-600" />
            <span>Invoices Ledger CSV</span>
          </button>
          <button
            onClick={() => handleExportCSV('dispatches')}
            className="px-3 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm shadow-ocean-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Dispatches CSV</span>
          </button>
        </div>
      </div>

      {/* 3 Core Financial Pillars: Sales vs Collections vs Receivables */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Billed Sales</span>
            <div className="w-8 h-8 rounded-xl bg-ocean-50 text-ocean-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {formatCurrency(totalGrossSales)}
          </div>
          <p className="text-[11px] text-slate-500">Total invoice value generated to date</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Cash & Bank Collected</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            {formatCurrency(totalCollected)}
          </div>
          <p className="text-[11px] text-slate-500">Reconciled funds in bank and cash accounts</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Outstanding Receivables Due</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600 font-mono">
            {formatCurrency(totalOutstanding)}
          </div>
          <p className="text-[11px] text-slate-500">Unsettled balance across active client ledgers</p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'overview'
              ? 'bg-ocean-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Revenue & Collections Trend
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'products'
              ? 'bg-ocean-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Product-Wise Volume & Revenue
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'customers'
              ? 'bg-ocean-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Customer Purchasing Ranks
        </button>
      </div>

      {/* Tab 1: Overview Chart */}
      {activeTab === 'overview' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Monthly Financial Comparison</h3>
              <p className="text-xs text-slate-500">Sales revenue versus realized collections</p>
            </div>
            <span className="text-xs font-mono text-slate-400">All amounts in INR (₹)</span>
          </div>

          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="sales" name="Billed Sales (₹)" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="collections" name="Cash Collected (₹)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab 2: Product-wise Sales and Dispatches */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Product-Wise Sales & Dispatch Matrix</h3>
              <p className="text-xs text-slate-500">Track units billed, revenue generated, and dispatch delivery gap</p>
            </div>
            <button
              onClick={() => handleExportCSV('products')}
              className="text-xs text-ocean-600 font-semibold hover:underline"
            >
              Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b">
                <tr>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Bottle Size</th>
                  <th className="p-3 text-right">Current Available Stock</th>
                  <th className="p-3 text-right">Units Billed</th>
                  <th className="p-3 text-right">Units Dispatched</th>
                  <th className="p-3 text-right">Pending Dispatch</th>
                  <th className="p-3 text-right">Total Revenue Billed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productStats.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{p.name}</td>
                    <td className="p-3 text-slate-600 font-medium">{p.size}</td>
                    <td className="p-3 text-right font-mono font-bold">{p.stock.toLocaleString()} u</td>
                    <td className="p-3 text-right font-mono font-semibold text-ocean-700">{p.unitsBilled.toLocaleString()} u</td>
                    <td className="p-3 text-right font-mono font-semibold text-cyan-700">{p.unitsDispatched.toLocaleString()} u</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-600">{p.pendingDispatch.toLocaleString()} u</td>
                    <td className="p-3 text-right font-mono font-extrabold text-slate-900">{formatCurrency(p.revenueBilled)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Customer-Wise Purchasing */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Top Purchasing Customers</h3>
              <p className="text-xs text-slate-500">Commercial accounts ranked by cumulative purchases</p>
            </div>
            <button
              onClick={() => handleExportCSV('customers')}
              className="text-xs text-ocean-600 font-semibold hover:underline"
            >
              Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b">
                <tr>
                  <th className="p-3">Rank / Customer ID</th>
                  <th className="p-3">Business Name</th>
                  <th className="p-3">Customer Type</th>
                  <th className="p-3 text-center">Orders Placed</th>
                  <th className="p-3 text-right">Total Purchased Value</th>
                  <th className="p-3 text-right">Outstanding Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customerStats.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-500">#{idx + 1} • {c.customerId}</td>
                    <td className="p-3 font-bold text-slate-900">{c.name}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-800">
                        {c.type}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-800">{c.ordersCount}</td>
                    <td className="p-3 text-right font-mono font-extrabold text-ocean-800 text-sm">
                      {formatCurrency(c.totalPurchased)}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-rose-600">
                      {formatCurrency(c.outstandingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsAdmin;
