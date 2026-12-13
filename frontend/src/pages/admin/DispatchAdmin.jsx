import React, { useState, useEffect } from 'react';
import {
  Truck,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  X,
  Calendar,
  Clock,
  User,
  Phone,
  MapPin,
  FileText,
  Boxes,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import api from '../../services/api.js';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters.js';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export const DispatchAdmin = () => {
  const { showToast } = useBusiness();
  const { user } = useAuth();

  const [dispatches, setDispatches] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState(null);

  // Form State
  const [dispatchForm, setDispatchForm] = useState({
    customerId: '',
    customerName: '',
    customerMobile: '',
    deliveryAddress: '',
    invoiceId: '',
    invoiceNumber: '',
    vehicleNumber: 'MH-02-CQ-8812',
    driverName: 'Sanjay Yadav',
    driverPhone: '+91 98111 22334',
    items: [],
    status: 'Fully Dispatched',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [dsps, custs, prods, invs] = await Promise.all([
        api.getDispatches(),
        api.getCustomers(),
        api.getProducts(),
        api.getInvoices()
      ]);
      setDispatches(dsps);
      setCustomers(custs);
      setProducts(prods);
      setInvoices(invs);

      if (custs.length > 0 && !dispatchForm.customerId) {
        setDispatchForm((prev) => ({
          ...prev,
          customerId: custs[0].id,
          customerName: custs[0].name,
          customerMobile: custs[0].mobile,
          deliveryAddress: custs[0].address
        }));
      }

      if (prods.length > 0 && dispatchForm.items.length === 0) {
        setDispatchForm((prev) => ({
          ...prev,
          items: [
            {
              productId: prods[0].id,
              productName: prods[0].name,
              size: prods[0].size,
              orderedQuantity: 100,
              dispatchedQuantity: 100,
              remainingQuantity: 0
            }
          ]
        }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerSelect = (custId) => {
    const cust = customers.find((c) => c.id === custId || c.customerId === custId);
    if (cust) {
      // Find latest invoice for this customer if any
      const custInvoices = invoices.filter((i) => i.customerId === cust.id || i.customerId === cust.customerId);
      const latestInv = custInvoices[0] || null;

      setDispatchForm((prev) => ({
        ...prev,
        customerId: cust.id,
        customerName: cust.name,
        customerMobile: cust.mobile,
        deliveryAddress: cust.address,
        invoiceId: latestInv ? latestInv.id : '',
        invoiceNumber: latestInv ? latestInv.invoiceNumber : ''
      }));
    }
  };

  const handleAddItem = () => {
    if (products.length === 0) return;
    const prod = products[0];
    setDispatchForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: prod.id,
          productName: prod.name,
          size: prod.size,
          orderedQuantity: 50,
          dispatchedQuantity: 50,
          remainingQuantity: 0
        }
      ]
    }));
  };

  const handleRemoveItem = (index) => {
    setDispatchForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemProductChange = (index, prodId) => {
    const prod = products.find((p) => p.id === prodId);
    if (!prod) return;
    const items = [...dispatchForm.items];
    const ordered = items[index].orderedQuantity || 50;
    const dispatched = items[index].dispatchedQuantity || 50;
    items[index] = {
      productId: prod.id,
      productName: prod.name,
      size: prod.size,
      orderedQuantity: ordered,
      dispatchedQuantity: dispatched,
      remainingQuantity: Math.max(0, ordered - dispatched)
    };
    setDispatchForm((prev) => ({ ...prev, items }));
  };

  const handleOrderedQtyChange = (index, qty) => {
    const items = [...dispatchForm.items];
    const ordered = Math.max(0, Number(qty) || 0);
    const dispatched = items[index].dispatchedQuantity || ordered;
    items[index].orderedQuantity = ordered;
    items[index].remainingQuantity = Math.max(0, ordered - dispatched);
    setDispatchForm((prev) => ({ ...prev, items }));
  };

  const handleDispatchedQtyChange = (index, qty) => {
    const items = [...dispatchForm.items];
    const dispatched = Math.max(1, Number(qty) || 1);
    const ordered = items[index].orderedQuantity || dispatched;
    items[index].dispatchedQuantity = dispatched;
    items[index].remainingQuantity = Math.max(0, ordered - dispatched);
    setDispatchForm((prev) => ({ ...prev, items }));
  };

  // Submission with CORE stock validation
  const handleCreateDispatch = async (e) => {
    e.preventDefault();

    // Check available stock first
    for (const item of dispatchForm.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && item.dispatchedQuantity > prod.stock) {
        showToast(
          `Insufficient stock for "${prod.name}". Available: ${prod.stock} units, Dispatched: ${item.dispatchedQuantity} units.`,
          'error'
        );
        return;
      }
    }

    try {
      const res = await api.createDispatch(dispatchForm);
      showToast(`Dispatch ${res.dispatchNumber} confirmed and stock updated in real time!`);
      setCreateModalOpen(false);
      loadData();
      setSelectedDispatch(res);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = dispatches.filter((d) => {
    const matchesStatus = statusFilter === 'All' || d.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch =
      d.dispatchNumber.toLowerCase().includes(search.toLowerCase()) ||
      d.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (d.vehicleNumber && d.vehicleNumber.toLowerCase().includes(search.toLowerCase())) ||
      (d.driverName && d.driverName.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Dispatch & Logistics Management</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-200 uppercase">
              Core Module
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time tracking of water bottles sent to customers with automated inventory deduction & driver/vehicle assignment.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-700 hover:to-cyan-700 text-white font-bold text-xs shadow-md transition-all shadow-ocean-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Dispatch Entry</span>
        </button>
      </div>

      {/* Available Stock Quick Strip (To verify stock before dispatching) */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-bold text-cyan-300">
            <Boxes className="w-4 h-4 text-cyan-400" />
            <span>Plant Available Stock for Dispatch:</span>
          </div>
          <span className="text-[11px] text-slate-400">Strict stock validation enforced</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {products.map((p) => {
            const isLow = Number(p.stock) <= Number(p.lowStockThreshold);
            return (
              <div
                key={p.id}
                className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700 flex flex-col justify-between"
              >
                <div className="text-[10px] text-slate-400 font-mono truncate">{p.size}</div>
                <div className="flex items-baseline justify-between mt-1">
                  <span className={`text-sm font-extrabold font-mono ${isLow ? 'text-amber-400' : 'text-white'}`}>
                    {p.stock.toLocaleString()} u
                  </span>
                  {isLow && (
                    <span className="text-[9px] font-bold text-amber-400 bg-amber-950/60 px-1 py-0.2 rounded">
                      Low
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {['All', 'Fully Dispatched', 'Partially Dispatched', 'Pending', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === st
                  ? 'bg-ocean-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dispatch #, vehicle, driver..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Dispatches Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Dispatch ID / Date</th>
                <th className="py-3.5 px-4">Customer & Destination</th>
                <th className="py-3.5 px-4">Invoice Ref</th>
                <th className="py-3.5 px-4">Dispatched Items</th>
                <th className="py-3.5 px-4">Logistics Vehicle / Driver</th>
                <th className="py-3.5 px-4">Staff Operator</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    Loading dispatch records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    No dispatch records found.
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900">{d.dispatchNumber}</div>
                      <div className="text-[11px] text-slate-500">{formatDate(d.date, true)}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{d.customerName}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-xs">{d.deliveryAddress || '-'}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-ocean-700 font-semibold">
                      {d.invoiceNumber || 'Direct Order'}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        {(d.items || []).map((it, idx) => (
                          <div key={idx} className="text-xs">
                            <span className="font-semibold text-slate-800">{it.productName}</span>:
                            <span className="font-bold text-ocean-700 ml-1">{it.dispatchedQuantity} units</span>
                            {it.remainingQuantity > 0 && (
                              <span className="text-[10px] text-amber-600 ml-1 font-mono">
                                (Remaining: {it.remainingQuantity})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 font-semibold text-slate-800">
                        <Truck className="w-3.5 h-3.5 text-cyan-600" />
                        <span>{d.vehicleNumber || 'Van Fleet'}</span>
                      </div>
                      <div className="text-[10px] text-slate-500">Driver: {d.driverName || '-'}</div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {d.staffName || 'Staff'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusBadgeClass(d.status)}`}>
                        {d.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setSelectedDispatch(d)}
                        className="px-2.5 py-1 rounded-lg bg-ocean-50 text-ocean-700 hover:bg-ocean-100 font-semibold text-[11px]"
                      >
                        Challan Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE DISPATCH ENTRY MODAL (Section 8 Dedicated Dispatch Form) */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-ocean-950 to-ocean-800 text-white p-6 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center border border-cyan-400/30">
                  <Truck className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Record Commercial Product Dispatch</h3>
                  <p className="text-xs text-slate-300">
                    Deducts stock automatically from inventory upon confirmation
                  </p>
                </div>
              </div>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateDispatch} className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
              {/* Customer and Invoice Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Customer / Consignee *</label>
                  <select
                    required
                    value={dispatchForm.customerId}
                    onChange={(e) => handleCustomerSelect(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none bg-white font-medium"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.customerType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Invoice / Order Reference</label>
                  <input
                    type="text"
                    value={dispatchForm.invoiceNumber}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, invoiceNumber: e.target.value })}
                    placeholder="e.g. INV-2026-001 (Optional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Delivery Destination */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Delivery Destination Address *</label>
                <input
                  type="text"
                  required
                  value={dispatchForm.deliveryAddress}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, deliveryAddress: e.target.value })}
                  placeholder="Loading dock, warehouse address..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>

              {/* Items to Dispatch with Stock Validation */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Dispatched Water Bottle Quantities</h4>
                    <p className="text-[11px] text-slate-500">Compare quantity against available plant stock</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-ocean-50 text-ocean-700 font-bold hover:bg-ocean-100 border border-ocean-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {dispatchForm.items.map((item, idx) => {
                    const currentProd = products.find((p) => p.id === item.productId);
                    const availStock = currentProd ? currentProd.stock : 0;
                    const isExceeding = item.dispatchedQuantity > availStock;

                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border transition-all ${
                          isExceeding
                            ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-400/20'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          <div className="sm:col-span-4">
                            <label className="block text-[10px] text-slate-500 mb-1">Product SKU</label>
                            <select
                              value={item.productId}
                              onChange={(e) => handleItemProductChange(idx, e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                            >
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} ({p.size}) [Stock: {p.stock}]
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-slate-500 mb-1">Ordered Qty</label>
                            <input
                              type="number"
                              min="0"
                              value={item.orderedQuantity}
                              onChange={(e) => handleOrderedQtyChange(idx, e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-center font-bold"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[10px] text-slate-500 mb-1">Dispatched Qty *</label>
                            <input
                              type="number"
                              min="1"
                              value={item.dispatchedQuantity}
                              onChange={(e) => handleDispatchedQtyChange(idx, e.target.value)}
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-center font-extrabold ${
                                isExceeding ? 'border-rose-400 text-rose-700 bg-white' : 'border-slate-300'
                              }`}
                            />
                          </div>

                          <div className="sm:col-span-2 text-right">
                            <label className="block text-[10px] text-slate-500 mb-1">Remaining Qty</label>
                            <span className="font-bold font-mono text-amber-700 block pt-1.5">
                              {item.remainingQuantity} u
                            </span>
                          </div>

                          <div className="sm:col-span-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              disabled={dispatchForm.items.length <= 1}
                              className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Stock validation badge */}
                        <div className="mt-2 flex items-center justify-between text-[11px] pt-2 border-t border-slate-200/60">
                          <span className="text-slate-500">
                            Current Available Stock: <strong>{availStock} units</strong>
                          </span>
                          {isExceeding ? (
                            <span className="text-rose-600 font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Cannot dispatch more than {availStock} units!</span>
                            </span>
                          ) : (
                            <span className="text-emerald-600 font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Sufficient Stock Available (Post-dispatch: {availStock - item.dispatchedQuantity})</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Vehicle & Driver Assignment */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    value={dispatchForm.vehicleNumber}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, vehicleNumber: e.target.value })}
                    placeholder="MH-02-CQ-8812"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={dispatchForm.driverName}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, driverName: e.target.value })}
                    placeholder="Sanjay Yadav"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Contact Phone</label>
                  <input
                    type="tel"
                    value={dispatchForm.driverPhone}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, driverPhone: e.target.value })}
                    placeholder="+91 98111 22334"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Status and Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Dispatch Status</label>
                  <select
                    value={dispatchForm.status}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none bg-white"
                  >
                    <option value="Fully Dispatched">Fully Dispatched (100% order sent)</option>
                    <option value="Partially Dispatched">Partially Dispatched (Partial batch)</option>
                    <option value="Pending">Pending Loading</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Route & Security Gate Notes</label>
                  <input
                    type="text"
                    value={dispatchForm.notes}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, notes: e.target.value })}
                    placeholder="Gate pass #4, empty return jars to be collected..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-700 hover:to-cyan-700 text-white font-bold shadow-md shadow-ocean-600/20 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Dispatch & Deduct Stock</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DISPATCH CHALLAN DETAILS MODAL */}
      {selectedDispatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-ocean-950 to-ocean-800 text-white p-6 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 uppercase">
                  DELIVERY CHALLAN
                </span>
                <h3 className="text-lg font-bold">{selectedDispatch.dispatchNumber}</h3>
                <p className="text-xs text-slate-300">{formatDate(selectedDispatch.date, true)}</p>
              </div>
              <button onClick={() => setSelectedDispatch(null)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 text-xs">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Customer Consignee</span>
                  <div className="font-bold text-sm text-slate-900">{selectedDispatch.customerName}</div>
                  <div className="text-slate-600 mt-1">{selectedDispatch.deliveryAddress}</div>
                  <div className="text-slate-500 mt-0.5">Phone: {selectedDispatch.customerMobile || '-'}</div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Logistics Assignment</span>
                  <div className="text-slate-800 font-bold font-mono">Vehicle: {selectedDispatch.vehicleNumber || 'Plant Van'}</div>
                  <div className="text-slate-600 mt-1">Driver: {selectedDispatch.driverName} ({selectedDispatch.driverPhone || '-'})</div>
                  <div className="text-slate-600 mt-0.5">Dispatched By: {selectedDispatch.staffName}</div>
                  <div className="mt-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(selectedDispatch.status)}`}>
                      {selectedDispatch.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b">
                    <tr>
                      <th className="p-3">Product Description</th>
                      <th className="p-3">Size</th>
                      <th className="p-3 text-right">Ordered</th>
                      <th className="p-3 text-right">Dispatched</th>
                      <th className="p-3 text-right">Remaining</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(selectedDispatch.items || []).map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-bold text-slate-900">{it.productName}</td>
                        <td className="p-3 text-slate-600">{it.size}</td>
                        <td className="p-3 text-right font-mono">{it.orderedQuantity}</td>
                        <td className="p-3 text-right font-mono font-bold text-ocean-700">{it.dispatchedQuantity}</td>
                        <td className="p-3 text-right font-mono text-amber-600">{it.remainingQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedDispatch.notes && (
                <div className="p-3 rounded-xl bg-slate-50 border text-slate-600">
                  <strong className="block text-slate-800 font-semibold mb-0.5">Delivery Notes:</strong>
                  <span>{selectedDispatch.notes}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                <div className="text-center p-3 border border-dashed rounded-xl text-slate-400">
                  <div className="h-10" />
                  <span className="text-[10px] block">Dispatcher Plant Signature</span>
                </div>
                <div className="text-center p-3 border border-dashed rounded-xl text-slate-400">
                  <div className="h-10" />
                  <span className="text-[10px] block">Customer Receiving Stamp / Sign</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedDispatch(null)}
                className="py-2 px-5 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-900 text-xs"
              >
                Close Challan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DispatchAdmin;
