import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  AlertTriangle,
  History,
  Search,
  Filter,
  CheckCircle2,
  X,
  Layers,
  Factory
} from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters.js';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export const InventoryAdmin = () => {
  const { showToast } = useBusiness();
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockInModalOpen, setStockInModalOpen] = useState(false);
  const [txSearch, setTxSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const [stockInForm, setStockInForm] = useState({
    productId: '',
    quantity: '',
    referenceId: '',
    notes: ''
  });

  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      const sum = await api.getInventorySummary();
      const txs = await api.getStockTransactions();
      setSummary(sum);
      setTransactions(txs);
      if (sum.products && sum.products.length > 0 && !stockInForm.productId) {
        setStockInForm((prev) => ({ ...prev, productId: sum.products[0].id }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStockInSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.recordStockIn({
        productId: stockInForm.productId,
        quantity: Number(stockInForm.quantity),
        referenceId: stockInForm.referenceId || `BATCH-PROD-${Date.now().toString().slice(-4)}`,
        notes: stockInForm.notes || 'Plant production batch stock-in'
      });
      showToast(res.message || 'Stock recorded successfully!');
      setStockInModalOpen(false);
      setStockInForm({ productId: summary?.products[0]?.id || '', quantity: '', referenceId: '', notes: '' });
      loadInventoryData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    const matchesType = typeFilter === 'All' || t.type === typeFilter;
    const matchesSearch =
      t.productName.toLowerCase().includes(txSearch.toLowerCase()) ||
      t.size.toLowerCase().includes(txSearch.toLowerCase()) ||
      (t.referenceId && t.referenceId.toLowerCase().includes(txSearch.toLowerCase())) ||
      t.transactionId.toLowerCase().includes(txSearch.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Inventory & Stock Movement Ledger</h2>
          <p className="text-xs text-slate-500">
            Real-time batch-level tracking. Every dispatch, production run, and adjustment is recorded with audit history.
          </p>
        </div>

        <button
          onClick={() => setStockInModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-700 hover:to-cyan-700 text-white font-bold text-xs shadow-md transition-all shadow-ocean-600/20"
        >
          <Factory className="w-4 h-4" />
          <span>Record Production / Stock-In</span>
        </button>
      </div>

      {/* Product-wise Stock Cards (Tracked Separately as Specified in Section 9) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {(summary?.products || []).map((p) => {
          const isLow = p.isLowStock;
          const pct = Math.min(100, Math.round((p.stock / (p.lowStockThreshold * 3)) * 100));

          return (
            <div
              key={p.id}
              className={`bg-white p-6 rounded-3xl border shadow-sm space-y-4 transition-all ${
                isLow ? 'border-amber-300 ring-2 ring-amber-400/20' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 uppercase">{p.sku}</span>
                  <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusBadgeClass(p.status)}`}>
                  {p.status}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <div className="text-2xl font-black text-slate-900">
                    {p.stock.toLocaleString()}{' '}
                    <span className="text-xs font-normal text-slate-500">units</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Threshold: {p.lowStockThreshold} units
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-slate-700">{formatCurrency(p.stockValue)}</div>
                  <div className="text-[10px] text-slate-400">Inventory Valuation</div>
                </div>
              </div>

              {/* Stock Level Progress Indicator */}
              <div className="space-y-1">
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isLow ? 'bg-amber-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>0 units</span>
                  <span>Safety: {p.lowStockThreshold}</span>
                  <span>Optimal: {p.lowStockThreshold * 3}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Movement History Table (Section 9 Requirement: Never overwrite, maintain stock tx records) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-ocean-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Stock Transaction & Audit Ledger</h3>
              <p className="text-xs text-slate-500">All historical inbound and outbound movements</p>
            </div>
          </div>

          {/* Type filters and search */}
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              {['All', 'Production', 'Stock-In', 'Dispatch', 'Adjustment'].map((type) => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    typeFilter === type
                      ? 'bg-white text-ocean-900 font-bold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search reference or product..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3">Tx ID</th>
                <th className="py-3 px-3">Bottle Product</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3 text-right">Previous</th>
                <th className="py-3 px-3 text-right">Movement</th>
                <th className="py-3 px-3 text-right">New Stock</th>
                <th className="py-3 px-3">Reference / Order</th>
                <th className="py-3 px-3">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-slate-400">
                    No transactions match criteria.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => {
                  const isPositive = tx.quantity > 0;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-500">
                        {formatDate(tx.date, true)}
                      </td>

                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {tx.transactionId}
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{tx.productName}</span>
                        <span className="text-[10px] text-cyan-700">{tx.size}</span>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            tx.type === 'Production' || tx.type === 'Stock-In'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : tx.type === 'Dispatch'
                              ? 'bg-sky-50 text-sky-700 border border-sky-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-slate-500">
                        {tx.previousStock.toLocaleString()}
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold">
                        <span
                          className={`inline-flex items-center gap-0.5 ${
                            isPositive ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isPositive ? '+' : ''}
                          {tx.quantity.toLocaleString()}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {tx.newStock.toLocaleString()}
                      </td>

                      <td className="py-3 px-3 font-mono text-slate-600">
                        <div>{tx.referenceId || '-'}</div>
                        {tx.notes && <div className="text-[10px] text-slate-400 truncate max-w-xs">{tx.notes}</div>}
                      </td>

                      <td className="py-3 px-3 text-slate-500">
                        {tx.performedBy || 'Staff'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Stock In Modal */}
      {stockInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-ocean-950 to-ocean-800 text-white p-6 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Record Production Stock-In</h3>
                <p className="text-xs text-slate-300">Add completed bottling batch to inventory</p>
              </div>
              <button onClick={() => setStockInModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStockInSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Product *</label>
                <select
                  required
                  value={stockInForm.productId}
                  onChange={(e) => setStockInForm({ ...stockInForm, productId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none bg-white"
                >
                  {(summary?.products || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.size}) – Current Stock: {p.stock}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Units Bottled / Added *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={stockInForm.quantity}
                  onChange={(e) => setStockInForm({ ...stockInForm, quantity: e.target.value })}
                  placeholder="e.g. 500 units"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Batch / Production Reference</label>
                <input
                  type="text"
                  value={stockInForm.referenceId}
                  onChange={(e) => setStockInForm({ ...stockInForm, referenceId: e.target.value })}
                  placeholder="e.g. BATCH-2026-03C"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none uppercase"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quality & Hygiene Inspection Notes</label>
                <textarea
                  rows="2"
                  value={stockInForm.notes}
                  onChange={(e) => setStockInForm({ ...stockInForm, notes: e.target.value })}
                  placeholder="Ozone seal verified, conductivity within 120 TDS range..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStockInModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-700 hover:to-cyan-700 text-white font-bold shadow-md shadow-ocean-600/20"
                >
                  Add to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryAdmin;
