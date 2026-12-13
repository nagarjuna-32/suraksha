import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Phone,
  Mail,
  MapPin,
  FileText,
  Truck,
  CreditCard,
  X,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters.js';
import { useBusiness } from '../../context/BusinessContext.jsx';

export const CustomersAdmin = () => {
  const { showToast } = useBusiness();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [viewHistoryCustomer, setViewHistoryCustomer] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    mobile: '',
    email: '',
    address: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    customerType: 'Retailer',
    creditLimit: '50000'
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.getCustomers();
      setCustomers(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cust = null) => {
    if (cust) {
      setEditingCustomer(cust);
      setFormData({
        name: cust.name,
        contactPerson: cust.contactPerson || '',
        mobile: cust.mobile,
        email: cust.email || '',
        address: cust.address,
        city: cust.city || 'Mumbai',
        state: cust.state || 'Maharashtra',
        pincode: cust.pincode || '',
        customerType: cust.customerType || 'Retailer',
        creditLimit: cust.creditLimit || '50000'
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        contactPerson: '',
        mobile: '',
        email: '',
        address: '',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '',
        customerType: 'Retailer',
        creditLimit: '50000'
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCustomer) {
        await api.updateCustomer(editingCustomer.id, formData);
        showToast(`Customer account "${formData.name}" updated successfully.`);
      } else {
        await api.createCustomer(formData);
        showToast(`New customer "${formData.name}" registered.`);
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleViewHistory = async (cust) => {
    try {
      const detailed = await api.getCustomerById(cust.id);
      setViewHistoryCustomer(detailed);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = customers.filter((c) => {
    const matchesType = typeFilter === 'All' || c.customerType.toLowerCase() === typeFilter.toLowerCase();
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.customerId.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile.includes(search) ||
      (c.contactPerson && c.contactPerson.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Customer Directory & Commercial Accounts</h2>
          <p className="text-xs text-slate-500">
            Manage retailers, distributors, corporate tech parks, and residential clients with outstanding balances.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold text-xs shadow-md transition-all shadow-ocean-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Customer</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {['All', 'Retailer', 'Wholesaler', 'Distributor', 'Individual'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                typeFilter === t
                  ? 'bg-ocean-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Customer ID / Business</th>
                <th className="py-3.5 px-4">Contact Person</th>
                <th className="py-3.5 px-4">Phone / Email</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4 text-center">Payment Policy</th>
                <th className="py-3.5 px-4 text-center">Account Status</th>
                <th className="py-3.5 px-4 text-center">History & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Loading customer accounts...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    No customers found matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const hasDue = Number(c.outstandingBalance || 0) > 0;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{c.customerId}</div>
                        <div className="text-[10px] text-slate-500 truncate max-w-xs">{c.address}</div>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {c.contactPerson || '-'}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-slate-800">{c.mobile}</div>
                        <div className="text-[10px] text-slate-400">{c.email || '-'}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          {c.customerType}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Immediate Settlement (No Credit)
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                          Active
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleViewHistory(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-ocean-700 bg-ocean-50 hover:bg-ocean-100 font-medium text-[11px]"
                            title="View Full Ledger History"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ledger</span>
                          </button>
                          <button
                            onClick={() => handleOpenModal(c)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-ocean-600 hover:bg-slate-100"
                            title="Edit Details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-ocean-950 to-ocean-800 text-white p-6 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  {editingCustomer ? 'Edit Customer Account' : 'Register New Customer Account'}
                </h3>
                <p className="text-xs text-slate-300">Commercial distributor & retail account details</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business / Customer Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Apex Hypermarket Ltd"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g. Suresh Menon"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98450 11223"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="purchase@apex.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Customer Type *</label>
                  <select
                    value={formData.customerType}
                    onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none bg-white"
                  >
                    <option value="Retailer">Retailer</option>
                    <option value="Wholesaler">Wholesaler</option>
                    <option value="Distributor">Distributor</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Billing & Delivery Address *</label>
                <textarea
                  rows="2"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, Industrial Area, Landmark..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold shadow-md shadow-ocean-600/20"
                >
                  {editingCustomer ? 'Update Customer' : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Full Transaction History Modal */}
      {viewHistoryCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-ocean-950 to-ocean-800 text-white p-6 flex items-center justify-between shrink-0">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 uppercase">
                  {viewHistoryCustomer.customerId}
                </span>
                <h3 className="text-lg font-bold">{viewHistoryCustomer.name}</h3>
                <p className="text-xs text-slate-300">
                  {viewHistoryCustomer.contactPerson} • {viewHistoryCustomer.mobile}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-300 block">Payment Policy:</span>
                <span className="text-sm font-extrabold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                  PAID IN FULL • ZERO CREDIT
                </span>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
              {/* Invoices List */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-ocean-600" />
                  <span>Invoices & Bills ({viewHistoryCustomer.invoices?.length || 0})</span>
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b">
                      <tr>
                        <th className="p-2.5">Invoice #</th>
                        <th className="p-2.5">Date</th>
                        <th className="p-2.5 text-right">Amount</th>
                        <th className="p-2.5 text-right">Balance</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(viewHistoryCustomer.invoices || []).map((inv) => (
                        <tr key={inv.id}>
                          <td className="p-2.5 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                          <td className="p-2.5 text-slate-500">{formatDate(inv.date)}</td>
                          <td className="p-2.5 text-right font-bold text-slate-900">{formatCurrency(inv.grandTotal)}</td>
                          <td className="p-2.5 text-right font-mono text-rose-600">{formatCurrency(inv.balanceAmount)}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusBadgeClass(inv.paymentStatus)}`}>
                              {inv.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dispatches List */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-cyan-600" />
                  <span>Dispatch History ({viewHistoryCustomer.dispatches?.length || 0})</span>
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b">
                      <tr>
                        <th className="p-2.5">Dispatch #</th>
                        <th className="p-2.5">Date</th>
                        <th className="p-2.5">Vehicle / Driver</th>
                        <th className="p-2.5">Items Dispatched</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(viewHistoryCustomer.dispatches || []).map((dsp) => (
                        <tr key={dsp.id}>
                          <td className="p-2.5 font-mono font-bold text-slate-900">{dsp.dispatchNumber}</td>
                          <td className="p-2.5 text-slate-500">{formatDate(dsp.date)}</td>
                          <td className="p-2.5 text-slate-700">{dsp.vehicleNumber || 'Van'} • {dsp.driverName || 'Driver'}</td>
                          <td className="p-2.5 text-slate-600">
                            {(dsp.items || []).map((it) => `${it.productName} (${it.dispatchedQuantity})`).join(', ')}
                          </td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusBadgeClass(dsp.status)}`}>
                              {dsp.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payments List */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>Payment Receipts ({viewHistoryCustomer.payments?.length || 0})</span>
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b">
                      <tr>
                        <th className="p-2.5">Receipt #</th>
                        <th className="p-2.5">Date</th>
                        <th className="p-2.5">Method</th>
                        <th className="p-2.5">Ref #</th>
                        <th className="p-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(viewHistoryCustomer.payments || []).map((pay) => (
                        <tr key={pay.id}>
                          <td className="p-2.5 font-mono font-bold text-slate-900">{pay.paymentReceiptNumber}</td>
                          <td className="p-2.5 text-slate-500">{formatDate(pay.date)}</td>
                          <td className="p-2.5 text-slate-700">{pay.paymentMethod}</td>
                          <td className="p-2.5 font-mono text-slate-500">{pay.referenceNumber || '-'}</td>
                          <td className="p-2.5 text-right font-extrabold text-emerald-600">+{formatCurrency(pay.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setViewHistoryCustomer(null)}
                className="py-2 px-5 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-900"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersAdmin;
