import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Plus,
  Search,
  Printer,
  Download,
  Trash2,
  CheckCircle2,
  X,
  CreditCard,
  Building,
  User,
  Calendar,
  Layers,
  ArrowRight,
  DollarSign,
  Percent,
  Check,
  AlertCircle,
  Clock,
  Phone,
  MapPin,
  Sparkles,
  RefreshCw,
  Wallet,
  Smartphone,
  Landmark
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../../services/api.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export const BillingAdmin = () => {
  const { showToast, settings } = useBusiness();
  const { user } = useAuth();

  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Autocomplete suggestions state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customerSuggestions, setCustomerSuggestions] = useState([]);
  const autocompleteRef = useRef(null);

  // Printable Invoice Modal State
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // New POS Bill State (Left Section: Bill Details)
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQuantity, setItemQuantity] = useState(10);
  const [itemUnitPrice, setItemUnitPrice] = useState(0);
  const [billItems, setBillItems] = useState([]);

  // Right Section: Summary & Payment State
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash'); // Cash, UPI, Card, Bank Transfer
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [billNotes, setBillNotes] = useState('');

  // Live Time
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  // Handle outside click for customer autocomplete
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [invs, custs, prods] = await Promise.all([
        api.getInvoices(),
        api.getCustomers(),
        api.getProducts()
      ]);
      setInvoices(invs);
      setCustomers(custs);
      setProducts(prods);

      if (prods.length > 0) {
        setSelectedProductId(prods[0].id);
        setItemUnitPrice(prods[0].price);
        // Default initial bill item
        if (billItems.length === 0) {
          setBillItems([
            {
              productId: prods[0].id,
              productName: prods[0].name,
              size: prods[0].size,
              quantity: 50,
              unitPrice: prods[0].price,
              total: prods[0].price * 50
            }
          ]);
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Customer Name text input handler with non-restricting autocomplete
  const handleCustomerNameChange = (val) => {
    setCustomerName(val);
    if (!val || val.trim().length === 0) {
      setCustomerSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const q = val.toLowerCase();
    const matches = customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.mobile && c.mobile.includes(q)) ||
        (c.contactPerson && c.contactPerson.toLowerCase().includes(q))
    );
    setCustomerSuggestions(matches);
    setShowSuggestions(matches.length > 0);
  };

  const handleSelectSuggestion = (cust) => {
    setCustomerName(cust.name);
    if (cust.mobile) setCustomerMobile(cust.mobile);
    if (cust.address) setCustomerAddress(cust.address);
    setShowSuggestions(false);
  };

  // Product Selection handler
  const handleProductSelectChange = (prodId) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setItemUnitPrice(prod.price);
    }
  };

  // Add Item to bill
  const handleAddProductToBill = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) {
      showToast('Please select a valid product.', 'error');
      return;
    }
    const qty = Math.max(1, Number(itemQuantity) || 1);
    const price = Math.max(0, Number(itemUnitPrice) || 0);

    // Check if product already exists in table, if so update quantity
    const existingIndex = billItems.findIndex((it) => it.productId === prod.id);
    if (existingIndex >= 0) {
      const updated = [...billItems];
      const newQty = updated[existingIndex].quantity + qty;
      updated[existingIndex].quantity = newQty;
      updated[existingIndex].unitPrice = price;
      updated[existingIndex].total = Number((newQty * price).toFixed(2));
      setBillItems(updated);
      showToast(`Updated quantity for ${prod.name}`);
    } else {
      const newItem = {
        productId: prod.id,
        productName: prod.name,
        size: prod.size,
        quantity: qty,
        unitPrice: price,
        total: Number((qty * price).toFixed(2))
      };
      setBillItems([...billItems, newItem]);
      showToast(`Added ${prod.name} (${prod.size}) to bill`);
    }
  };

  const handleRemoveItem = (index) => {
    setBillItems(billItems.filter((_, i) => i !== index));
  };

  const handleUpdateItemQty = (index, qty) => {
    const parsed = Math.max(1, Number(qty) || 1);
    const updated = [...billItems];
    updated[index].quantity = parsed;
    updated[index].total = Number((parsed * updated[index].unitPrice).toFixed(2));
    setBillItems(updated);
  };

  const handleUpdateItemPrice = (index, price) => {
    const parsed = Math.max(0, Number(price) || 0);
    const updated = [...billItems];
    updated[index].unitPrice = parsed;
    updated[index].total = Number((parsed * updated[index].quantity).toFixed(2));
    setBillItems(updated);
  };

  // Discount Percentage handler
  const handleDiscountPercentChange = (val) => {
    let num = Number(val);
    if (isNaN(num)) num = 0;
    if (num < 0) num = 0;
    if (num > 100) num = 100;
    setDiscountPercent(num);
  };

  // Calculations:
  // Subtotal = Quantity × Unit Price
  // Discount Amount = Subtotal × Discount Percentage / 100
  // Final Total = Subtotal - Discount Amount
  const subtotal = Number(billItems.reduce((sum, it) => sum + Number(it.total || 0), 0).toFixed(2));
  const validDiscountPercent = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  const discountAmount = Number(((subtotal * validDiscountPercent) / 100).toFixed(2));
  const finalTotal = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  // Generate & Pay Invoice Submission
  const handleGenerateInvoice = async (e) => {
    e.preventDefault();

    // Validations:
    if (!customerName || !customerName.trim()) {
      showToast('Please enter customer or business name.', 'error');
      return;
    }
    if (billItems.length === 0) {
      showToast('Please add at least one product to the bill.', 'error');
      return;
    }
    for (const it of billItems) {
      if (!it.quantity || it.quantity <= 0) {
        showToast(`Quantity must be greater than 0 for ${it.productName}`, 'error');
        return;
      }
      if (it.unitPrice < 0) {
        showToast(`Unit price cannot be negative for ${it.productName}`, 'error');
        return;
      }
    }
    if (validDiscountPercent < 0 || validDiscountPercent > 100) {
      showToast('Discount percentage must be between 0% and 100%.', 'error');
      return;
    }
    if (!paymentMethod) {
      showToast('Please select a payment method.', 'error');
      return;
    }
    if (!paymentConfirmed) {
      showToast('Please confirm full payment receipt before completing bill.', 'error');
      return;
    }

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      const invoicePayload = {
        customerName: customerName.trim(),
        customerMobile: customerMobile.trim(),
        customerAddress: customerAddress.trim(),
        items: billItems,
        subtotal,
        discountPercent: validDiscountPercent,
        discountAmount,
        grandTotal: finalTotal,
        paymentMethod,
        referenceNumber: paymentReference.trim() || `POS-${paymentMethod.toUpperCase()}-${Date.now().toString().slice(-4)}`,
        notes: billNotes.trim()
      };

      const res = await api.createInvoice(invoicePayload);
      showToast(`Invoice ${res.invoiceNumber} created and marked PAID in full!`);

      // Reset form
      setCustomerName('');
      setCustomerMobile('');
      setCustomerAddress('');
      setDiscountPercent(0);
      setPaymentConfirmed(false);
      setPaymentReference('');
      setBillNotes('');
      // Keep first product with 10 units for next customer
      if (products.length > 0) {
        setBillItems([
          {
            productId: products[0].id,
            productName: products[0].name,
            size: products[0].size,
            quantity: 10,
            unitPrice: products[0].price,
            total: products[0].price * 10
          }
        ]);
      }

      // Reload invoices list and auto open print modal for generated invoice
      await loadData();
      setSelectedInvoice(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // PDF Generation with jsPDF (Cleaned to show NO unpaid or balance fields)
  const exportPDF = (inv) => {
    try {
      const doc = new jsPDF();

      // Header Brand
      doc.setFontSize(18);
      doc.setTextColor(15, 43, 72);
      doc.text(settings.companyName || 'Suraksha Beverages', 14, 20);

      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text('Packaged Drinking Water Manufacturing & Supply', 14, 26);
      doc.text(`GSTIN: ${settings.gstin || '27AABCU9603R1ZM'} | Helpline: ${settings.phone || '+91 98765 43210'}`, 14, 31);
      doc.text(`${settings.address || 'Mumbai, Maharashtra'}`, 14, 36);

      // Line
      doc.setDrawColor(200);
      doc.line(14, 40, 196, 40);

      // Invoice Details
      doc.setFontSize(12);
      doc.setTextColor(15, 43, 72);
      doc.text(`CASH / POS INVOICE: ${inv.invoiceNumber}`, 14, 48);

      doc.setFontSize(9);
      doc.setTextColor(80);
      doc.text(`Date & Time: ${formatDate(inv.date, true)}`, 14, 54);
      doc.text(`Payment Status: PAID (${inv.paymentMethod})`, 14, 59);

      // Customer Details
      doc.text(`Customer Name: ${inv.customerName}`, 120, 48);
      doc.text(`Phone: ${inv.customerMobile || '-'}`, 120, 54);
      doc.text(`Address: ${inv.customerAddress || 'Direct Store Counter'}`, 120, 59);

      // Items Table
      const tableRows = (inv.items || []).map((it, idx) => [
        idx + 1,
        it.productName,
        it.size,
        it.quantity,
        `Rs. ${Number(it.unitPrice).toFixed(2)}`,
        `Rs. ${Number(it.total).toFixed(2)}`
      ]);

      autoTable(doc, {
        startY: 66,
        head: [['#', 'Description', 'Bottle Size', 'Quantity', 'Unit Rate', 'Line Total']],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [15, 43, 72], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 8 }
      });

      // Totals
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(9);
      doc.setTextColor(60);
      doc.text(`Product Subtotal: Rs. ${Number(inv.subtotal).toFixed(2)}`, 130, finalY);

      const dPct = inv.discountPercent !== undefined ? inv.discountPercent : inv.discount ? ((inv.discount / inv.subtotal) * 100).toFixed(0) : 0;
      const dAmt = inv.discountAmount !== undefined ? inv.discountAmount : inv.discount || 0;
      doc.text(`Discount (${dPct}%): - Rs. ${Number(dAmt).toFixed(2)}`, 130, finalY + 6);

      doc.setFontSize(12);
      doc.setTextColor(15, 43, 72);
      doc.text(`Final Amount: Rs. ${Number(inv.grandTotal).toFixed(2)}`, 130, finalY + 14);

      doc.setFontSize(10);
      doc.setTextColor(16, 185, 129);
      doc.text(`Amount Paid: Rs. ${Number(inv.paidAmount || inv.grandTotal).toFixed(2)} [PAID]`, 130, finalY + 21);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(120);
      doc.text('Payment Terms: Immediate Full Settlement. No Credit/Loan policy.', 14, finalY + 14);
      doc.text('Thank you for choosing Suraksha pure packaged drinking water!', 14, finalY + 20);

      doc.save(`${inv.invoiceNumber}.pdf`);
      showToast(`Downloaded ${inv.invoiceNumber}.pdf`);
    } catch (err) {
      showToast('PDF download failed: ' + err.message, 'error');
    }
  };

  const filteredInvoices = invoices.filter((i) => {
    const q = search.toLowerCase();
    return (
      i.invoiceNumber.toLowerCase().includes(q) ||
      i.customerName.toLowerCase().includes(q) ||
      (i.customerMobile && i.customerMobile.includes(q))
    );
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-ocean-950 via-ocean-900 to-ocean-800 text-white p-6 rounded-3xl shadow-xl border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400 text-ocean-950 uppercase tracking-wider">
              POS Terminal
            </span>
            <span className="text-xs text-cyan-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Express Water Bottle Billing System</h2>
          <p className="text-xs text-slate-300">
            Immediate cash & digital counter settlement. Strict zero-credit enterprise policy.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-2xl backdrop-blur-md border border-white/15">
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-cyan-300">Active Register</div>
            <div className="text-xs font-bold text-white">Counter #1 • {user?.name || 'Staff'}</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-cyan-400 text-ocean-950 flex items-center justify-center font-black text-sm">
            AQ
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN POS INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ========================================================= */}
        {/* LEFT SECTION – BILL DETAILS (7 COLS)                      */}
        {/* ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-7 bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-md space-y-6"
        >
          {/* Section 1: Customer Details (MANUAL ENTRY) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Customer Information (Manual Entry)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">Type any name freely</span>
            </div>

            {/* Manual Customer Name Input with Non-Restricting Autocomplete */}
            <div className="relative" ref={autocompleteRef}>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Customer / Business Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-cyan-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => handleCustomerNameChange(e.target.value)}
                  onFocus={() => {
                    if (customerName.trim().length > 0) {
                      const matches = customers.filter((c) =>
                        c.name.toLowerCase().includes(customerName.toLowerCase())
                      );
                      setCustomerSuggestions(matches);
                      setShowSuggestions(matches.length > 0);
                    }
                  }}
                  placeholder="e.g. Apex Hypermarket, Rajesh Verma, City Banquets..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none font-semibold text-slate-900 bg-slate-50/50 hover:bg-white transition-colors"
                />
              </div>

              {/* Autocomplete Suggestions Dropdown (Optional, never restricts typing) */}
              <AnimatePresence>
                {showSuggestions && customerSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-56 overflow-y-auto"
                  >
                    <div className="p-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border-b">
                      Matching Registered Customers (Click to auto-fill)
                    </div>
                    {customerSuggestions.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(c)}
                        className="w-full text-left p-2.5 hover:bg-cyan-50/70 transition-colors flex items-center justify-between border-b border-slate-100 last:border-0"
                      >
                        <div>
                          <div className="font-bold text-xs text-slate-900">{c.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {c.contactPerson ? `${c.contactPerson} • ` : ''}
                            {c.mobile || 'No phone'}
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-ocean-50 text-ocean-700">
                          {c.customerType}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Optional Mobile & Address Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery / Billing Address <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Street, locality, or counter pickup"
                    className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Product Selection & Add Row */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Select Water Bottle Products
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">Multiple items supported</span>
            </div>

            <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                {/* Product Dropdown */}
                <div className="sm:col-span-6">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Bottle Size</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductSelectChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-cyan-500 outline-none"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.size}) — {formatCurrency(p.price)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 text-xs text-center font-extrabold rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>

                {/* Unit Price */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unit Rate (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={itemUnitPrice}
                    onChange={(e) => setItemUnitPrice(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-xs text-center font-mono font-bold rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Add Product Button */}
              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleAddProductToBill}
                  className="px-4 py-2 rounded-xl bg-ocean-700 hover:bg-ocean-800 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product to Bill</span>
                </motion.button>
              </div>
            </div>

            {/* Products Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Bottle Product</th>
                    <th className="py-2.5 px-3">Size</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Rate</th>
                    <th className="py-2.5 px-3 text-right">Line Total</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <AnimatePresence>
                    {billItems.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-slate-400">
                          No products added to this bill yet.
                        </td>
                      </tr>
                    ) : (
                      billItems.map((item, idx) => (
                        <motion.tr
                          key={item.productId || idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.2 }}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="py-2.5 px-3 text-slate-400 font-mono">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{item.productName}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-ocean-50 text-ocean-700 font-semibold text-[10px]">
                              {item.size}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleUpdateItemQty(idx, e.target.value)}
                              className="w-16 px-1.5 py-0.5 text-center font-bold border rounded-lg border-slate-200 focus:ring-1 focus:ring-cyan-500 outline-none"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {formatCurrency(item.total)}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* ========================================================= */}
        {/* RIGHT SECTION – BILL SUMMARY & PAYMENT (5 COLS)           */}
        {/* ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="lg:col-span-5 space-y-6"
        >
          {/* Bill Summary Card */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-md space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
                  3
                </div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Bill Summary & Calculation
                </h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Full Pay POS
              </span>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3.5 text-xs">
              {/* Subtotal */}
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-semibold">Products Subtotal:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              {/* Percentage Discount Controls (Requirement 2) */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-cyan-600" />
                    <span>Discount Percentage (%)</span>
                  </label>
                  <div className="w-24">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={discountPercent}
                      onChange={(e) => handleDiscountPercentChange(e.target.value)}
                      className="w-full px-2.5 py-1 text-center text-xs font-extrabold rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500 outline-none bg-white"
                    />
                  </div>
                </div>

                {/* Quick Percentage Chips */}
                <div className="flex items-center gap-1.5">
                  {[0, 5, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPercent(pct)}
                      className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        discountPercent === pct
                          ? 'bg-cyan-600 text-white shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>

                {/* Computed Discount Amount Display */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                  <span className="text-slate-500">Calculated Discount Amount:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    - {formatCurrency(discountAmount)} ({validDiscountPercent}%)
                  </span>
                </div>
              </div>

              {/* Visually Prominent Final Total */}
              <div className="bg-gradient-to-br from-ocean-950 via-ocean-900 to-ocean-800 text-white p-5 rounded-2xl shadow-lg border border-cyan-400/30 text-center space-y-1">
                <span className="text-xs uppercase font-bold tracking-widest text-cyan-300">
                  Final Payable Amount
                </span>
                <motion.div
                  key={finalTotal}
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="text-3xl sm:text-4xl font-black tracking-tight text-white font-mono"
                >
                  {formatCurrency(finalTotal)}
                </motion.div>
                <div className="text-[11px] text-cyan-200/80 font-medium pt-1">
                  Subtotal {formatCurrency(subtotal)} − Discount {formatCurrency(discountAmount)}
                </div>
              </div>

              {/* Payment Method Selector (Requirement 3: Only Cash, UPI, Card, Bank Transfer) */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-slate-800">
                  Select Payment Method <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Cash', name: 'Cash', icon: Wallet },
                    { id: 'UPI', name: 'UPI', icon: Smartphone },
                    { id: 'Card', name: 'Card', icon: CreditCard },
                    { id: 'Bank Transfer', name: 'Bank Transfer', icon: Landmark }
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = paymentMethod === m.id;
                    return (
                      <motion.button
                        key={m.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                          isSelected
                            ? 'bg-ocean-50 border-cyan-500 text-ocean-950 ring-2 ring-cyan-400/30 font-bold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            isSelected ? 'bg-cyan-500 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs">{m.name}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Reference (Optional for UPI/Card/Bank) */}
              {paymentMethod !== 'Cash' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {paymentMethod} Reference / Transaction # <span className="text-slate-400">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="e.g. UPI Ref, Card Auth Code, or UTR #"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 outline-none font-mono"
                  />
                </div>
              )}

              {/* MANDATORY FULL PAYMENT CONFIRMATION (Requirement 3 & 6) */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={paymentConfirmed}
                    onChange={(e) => setPaymentConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                  <div className="text-xs">
                    <span className="font-extrabold text-emerald-950 block">
                      Confirm Full Payment of {formatCurrency(finalTotal)} Received
                    </span>
                    <span className="text-[11px] text-emerald-800">
                      Payment received in full via <strong>{paymentMethod}</strong>. No credit or loan permitted.
                    </span>
                  </div>
                </label>
              </div>

              {/* Generate Invoice Button (Requirement 6: Double-click guarded) */}
              <div className="pt-2">
                <motion.button
                  whileHover={!isSubmitting && paymentConfirmed ? { scale: 1.02 } : {}}
                  whileTap={!isSubmitting && paymentConfirmed ? { scale: 0.98 } : {}}
                  type="button"
                  disabled={isSubmitting || !paymentConfirmed || billItems.length === 0 || !customerName.trim()}
                  onClick={handleGenerateInvoice}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-ocean-700 to-cyan-600 hover:from-ocean-800 hover:to-cyan-700 text-white font-extrabold text-sm shadow-lg shadow-ocean-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{isSubmitting ? 'Processing Bill...' : 'Generate Invoice & Mark PAID'}</span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* RECENT PAID INVOICES LEDGER */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Completed Invoices</h3>
            <p className="text-xs text-slate-500">All invoices verified as PAID in full at billing</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice # or customer..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Invoice #</th>
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3">Customer Name</th>
                <th className="py-3 px-3">Items Summary</th>
                <th className="py-3 px-3 text-right">Subtotal</th>
                <th className="py-3 px-3 text-right">Discount</th>
                <th className="py-3 px-3 text-right">Final Total</th>
                <th className="py-3 px-3 text-center">Payment Method</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="10" className="text-center py-8 text-slate-400">
                    Loading invoices...
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-8 text-slate-400">
                    No matching invoices found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="py-3 px-3 text-slate-500">{formatDate(inv.date, true)}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{inv.customerName}</td>
                    <td className="py-3 px-3 text-slate-600">
                      {(inv.items || []).map((it) => `${it.productName} (${it.quantity})`).join(', ')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-500">{formatCurrency(inv.subtotal)}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-600">
                      {inv.discountPercent ? `${inv.discountPercent}% ` : ''}
                      (-{formatCurrency(inv.discountAmount || inv.discount || 0)})
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-extrabold text-slate-900 text-sm">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-800 text-[10px]">
                        {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        PAID
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="px-2.5 py-1 rounded-lg bg-ocean-50 text-ocean-700 hover:bg-ocean-100 font-semibold text-[11px] inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Print</span>
                        </button>
                        <button
                          onClick={() => exportPDF(inv)}
                          className="p-1 rounded-lg text-slate-400 hover:text-cyan-600"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRINTABLE INVOICE MODAL (NO UNPAID / NO BALANCE FIELDS) */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200"
            >
              {/* Modal Top Actions Bar */}
              <div className="no-print bg-slate-900 text-white p-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold">Printable Tax Invoice: {selectedInvoice.invoiceNumber}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    PAID IN FULL
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice</span>
                  </button>
                  <button
                    onClick={() => exportPDF(selectedInvoice)}
                    className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={() => setSelectedInvoice(null)}
                    className="p-1.5 text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Invoice Sheet */}
              <div id="printable-invoice" className="p-8 overflow-y-auto space-y-6 text-xs flex-1 bg-white">
                {/* Header */}
                <div className="flex items-start justify-between border-b pb-6">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-ocean-950 tracking-tight">
                      {settings.companyName || 'Suraksha Beverages Pvt Ltd'}
                    </h2>
                    <p className="text-slate-500 text-xs">
                      Packaged Drinking Water Bottling & Distribution
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      {settings.address || 'Plot 42, Crystal Springs Industrial Corridor, Mumbai, Maharashtra 400705'}
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      <strong>GSTIN:</strong> {settings.gstin || '27AABCU9603R1ZM'} | <strong>Helpline:</strong> {settings.phone || '+91 98765 43210'}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="px-3 py-1 rounded-md bg-emerald-100 text-emerald-800 font-bold text-xs uppercase tracking-wider inline-block">
                      OFFICIAL TAX INVOICE
                    </span>
                    <div className="text-base font-extrabold text-slate-900 font-mono">
                      {selectedInvoice.invoiceNumber}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      <strong>Date:</strong> {formatDate(selectedInvoice.date, true)}
                    </div>
                  </div>
                </div>

                {/* Customer & Payment Info */}
                <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Customer / Billed To:
                    </span>
                    <div className="font-bold text-sm text-slate-900">{selectedInvoice.customerName}</div>
                    <div className="text-slate-600 mt-0.5">{selectedInvoice.customerAddress || 'Direct Counter Sale'}</div>
                    <div className="text-slate-500 text-[11px] mt-1">Mobile: {selectedInvoice.customerMobile || '-'}</div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Payment Settlement:
                    </span>
                    <div className="font-bold text-slate-900">
                      Method: {selectedInvoice.paymentMethod}
                    </div>
                    <div className="mt-1">
                      <span className="inline-block px-3 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                        STATUS: PAID IN FULL
                      </span>
                    </div>
                    {selectedInvoice.referenceNumber && (
                      <div className="text-[10px] font-mono text-slate-500 mt-1">
                        Ref #: {selectedInvoice.referenceNumber}
                      </div>
                    )}
                  </div>
                </div>

                {/* Line Items Table */}
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-200 bg-slate-100/70 text-slate-700 font-bold text-[11px]">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Product Description</th>
                      <th className="py-2.5 px-3">Bottle Size</th>
                      <th className="py-2.5 px-3 text-right">Quantity</th>
                      <th className="py-2.5 px-3 text-right">Unit Rate</th>
                      <th className="py-2.5 px-3 text-right">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(selectedInvoice.items || []).map((it, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{it.productName}</td>
                        <td className="py-2.5 px-3 text-slate-600">{it.size}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">{it.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(it.unitPrice)}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatCurrency(it.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Calculation Summary (Requirement 3: Total Amount, Discount, Final Amount, Amount Paid, Payment Method, Status: PAID. Never show unpaid or balance) */}
                <div className="flex justify-end pt-2">
                  <div className="w-72 space-y-2 text-right">
                    <div className="flex justify-between text-slate-600">
                      <span>Total Subtotal:</span>
                      <span className="font-mono font-bold">{formatCurrency(selectedInvoice.subtotal)}</span>
                    </div>

                    <div className="flex justify-between text-emerald-600">
                      <span>
                        Discount ({selectedInvoice.discountPercent !== undefined ? selectedInvoice.discountPercent : 0}%):
                      </span>
                      <span className="font-mono font-bold">
                        - {formatCurrency(selectedInvoice.discountAmount || selectedInvoice.discount || 0)}
                      </span>
                    </div>

                    <div className="flex justify-between text-slate-900 font-black text-sm pt-2 border-t-2 border-slate-300">
                      <span>Final Total Amount:</span>
                      <span className="font-mono text-ocean-950">{formatCurrency(selectedInvoice.grandTotal)}</span>
                    </div>

                    <div className="flex justify-between text-emerald-700 font-extrabold text-sm pt-1 border-t border-slate-200">
                      <span>Amount Paid ({selectedInvoice.paymentMethod}):</span>
                      <span className="font-mono text-emerald-700">
                        {formatCurrency(selectedInvoice.paidAmount || selectedInvoice.grandTotal)}
                      </span>
                    </div>

                    <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200 text-center font-bold text-emerald-800 text-[11px] mt-2">
                      ✓ Paid in Full • Zero Remaining Balance
                    </div>
                  </div>
                </div>

                {/* Authorized Signatures & Disclaimer */}
                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                  <div className="space-y-1 text-[11px] text-slate-500">
                    <strong className="block text-slate-800">Commercial Sales Terms:</strong>
                    <div>• 100% full payment settlement completed at time of billing.</div>
                    <div>• Goods once sold and dispatched are sanitized & sealed.</div>
                    <div>• Verification of seal integrity is guaranteed at handover.</div>
                  </div>

                  <div className="text-right space-y-6 pt-2">
                    <div className="text-[11px] text-slate-500">For Suraksha Beverages Pvt Ltd</div>
                    <div className="pt-6 border-b border-slate-400 w-48 ml-auto" />
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider">
                      Authorized POS Signatory
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BillingAdmin;
