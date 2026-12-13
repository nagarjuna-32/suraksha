import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  DollarSign,
  Receipt,
  X,
  User,
  FileText
} from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export const PaymentsAdmin = () => {
  const { showToast } = useBusiness();
  const { user } = useAuth();

  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const [paymentForm, setPaymentForm] = useState({
    customerId: '',
    customerName: '',
    invoiceId: '',
    invoiceNumber: '',
    amount: '',
    paymentMethod: 'Cash',
    referenceNumber: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pays, custs, invs] = await Promise.all([
        api.getPayments(),
        api.getCustomers(),
        api.getInvoices()
      ]);
      setPayments(pays);
      setCustomers(custs);
      setInvoices(invs);

      if (custs.length > 0 && !paymentForm.customerId) {
        setPaymentForm((prev) => ({
          ...prev,
          customerId: custs[0].id,
          customerName: custs[0].name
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
      const custInvoices = invoices.filter(
        (i) => (i.customerId === cust.id || i.customerId === cust.customerId) && i.balanceAmount > 0
      );
      const firstDue = custInvoices[0] || null;

      setPaymentForm((prev) => ({
        ...prev,
        customerId: cust.id,
        customerName: cust.name,
        invoiceId: firstDue ? firstDue.id : '',
        invoiceNumber: firstDue ? firstDue.invoiceNumber : '',
        amount: firstDue ? firstDue.balanceAmount : ''
      }));
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!paymentForm.customerId || Number(paymentForm.amount) <= 0) {
      showToast('Please select a customer and enter a valid positive amount.', 'error');
      return;
    }

    try {
      const res = await api.recordPayment({
        ...paymentForm,
        amount: Number(paymentForm.amount)
      });
      showToast(`Payment receipt ${res.paymentReceiptNumber} recorded! Customer balance updated.`);
      setModalOpen(false);
      setPaymentForm({
        customerId: customers[0]?.id || '',
        customerName: customers[0]?.name || '',
        invoiceId: '',
        invoiceNumber: '',
        amount: '',
        paymentMethod: 'Cash',
        referenceNumber: '',
        notes: ''
      });
      loadData();
      setSelectedReceipt(res);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = payments.filter((p) => {
    const matchesMethod = methodFilter === 'All' || p.paymentMethod.toLowerCase() === methodFilter.toLowerCase();
    const matchesSearch =
      p.paymentReceiptNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(search.toLowerCase())) ||
      (p.referenceNumber && p.referenceNumber.toLowerCase().includes(search.toLowerCase()));
    return matchesMethod && matchesSearch;
  });

  const totalCollectedAmount = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Payments & Collections Ledger</h2>
          <p className="text-xs text-slate-500">
            Record customer settlements via Cash, UPI, Bank Transfer (NEFT/RTGS), or Cheques with automated balance reconciliation.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-700 hover:to-cyan-700 text-white font-bold text-xs shadow-md transition-all shadow-ocean-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Collection</span>
        </button>
      </div>

      {/* Overview Stat Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Total Collected</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {formatCurrency(totalCollectedAmount)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Total Receipts</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {payments.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-ocean-50 text-ocean-600 flex items-center justify-center">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Payment Modes Supported</span>
            <div className="text-xs font-bold text-slate-800 mt-1">
              Cash • UPI • RTGS • Cheque
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {['All', 'Cash', 'UPI', 'Bank Transfer', 'Cheque'].map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                methodFilter === m
                  ? 'bg-ocean-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search receipt #, customer, or ref..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Receipt #</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Linked Invoice</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Reference / UTR #</th>
                <th className="py-3.5 px-4 text-right">Amount Paid</th>
                <th className="py-3.5 px-4">Collected By</th>
                <th className="py-3.5 px-4 text-center">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-12 text-slate-400">
                    Loading payments...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-12 text-slate-400">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {pay.paymentReceiptNumber}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(pay.date, true)}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {pay.customerName}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-ocean-700 font-semibold">
                      {pay.invoiceNumber || 'Direct Account Due'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                        {pay.paymentMethod}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {pay.referenceNumber || '-'}
                    </td>

                    <td className="py-3.5 px-4 text-right font-extrabold text-emerald-600 font-mono text-sm">
                      +{formatCurrency(pay.amount)}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500">
                      {pay.recordedBy || 'Staff'}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setSelectedReceipt(pay)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-[11px]"
                      >
                        Receipt Slip
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECORD PAYMENT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-emerald-900 to-ocean-950 text-white p-6 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Record Customer Payment</h3>
                <p className="text-xs text-slate-300">Accept and reconcile commercial receivables</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer *</label>
                <select
                  required
                  value={paymentForm.customerId}
                  onChange={(e) => handleCustomerSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white font-medium"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} – Current Due: {formatCurrency(c.outstandingBalance)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    placeholder="10000.00"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Method *</label>
                  <select
                    value={paymentForm.paymentMethod}
                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI Transfer</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reference / UTR / Cheque #</label>
                  <input
                    type="text"
                    value={paymentForm.referenceNumber}
                    onChange={(e) => setPaymentForm({ ...paymentForm, referenceNumber: e.target.value })}
                    placeholder="e.g. UTR-987612 or UPI Ref"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Invoice Reference (Optional)</label>
                  <input
                    type="text"
                    value={paymentForm.invoiceNumber}
                    onChange={(e) => setPaymentForm({ ...paymentForm, invoiceNumber: e.target.value })}
                    placeholder="e.g. INV-2026-001"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Settlement Notes</label>
                <textarea
                  rows="2"
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  placeholder="Partial advance settlement for weekly supply..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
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
                  className="py-2.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-600/20"
                >
                  Record Payment & Issue Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT RECEIPT SLIP MODAL */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-emerald-800 to-ocean-950 text-white p-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-cyan-300 uppercase block">Official Receipt</span>
                <h3 className="text-base font-bold">{selectedReceipt.paymentReceiptNumber}</h3>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="text-center py-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <span className="text-xs text-slate-500 block">Amount Collected</span>
                <span className="text-3xl font-black text-emerald-700 font-mono">
                  {formatCurrency(selectedReceipt.amount)}
                </span>
                <span className="text-[11px] text-emerald-600 font-bold block mt-1">Payment Verified</span>
              </div>

              <div className="space-y-2 border-y py-3 border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold text-slate-900">{selectedReceipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date & Time:</span>
                  <span className="font-mono text-slate-700">{formatDate(selectedReceipt.date, true)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Mode:</span>
                  <span className="font-semibold text-slate-900">{selectedReceipt.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reference / UTR #:</span>
                  <span className="font-mono text-slate-700">{selectedReceipt.referenceNumber || '-'}</span>
                </div>
                {selectedReceipt.invoiceNumber && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Settled Against Invoice:</span>
                    <span className="font-mono font-bold text-ocean-700">{selectedReceipt.invoiceNumber}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Collected By:</span>
                  <span className="text-slate-700">{selectedReceipt.recordedBy || 'Staff'}</span>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  onClick={() => window.print()}
                  className="py-2.5 px-6 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 text-xs w-full"
                >
                  Print Receipt Slip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentsAdmin;
