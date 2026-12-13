import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  initialUsers,
  initialProducts,
  initialCustomers,
  initialInvoices,
  initialDispatches,
  initialPayments,
  initialStockTransactions,
  initialBusinessSettings
} from '../data/initialData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '../data/db.json');

class Store {
  constructor() {
    this.data = {
      users: [],
      products: [],
      customers: [],
      enquiries: [],
      invoices: [],
      dispatches: [],
      payments: [],
      stockTransactions: [],
      businessSettings: {}
    };
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // ensure all collections exist
        if (!this.data.users || this.data.users.length === 0) this.data.users = initialUsers;
        if (!this.data.products || this.data.products.length === 0) this.data.products = initialProducts;
        if (!this.data.customers || this.data.customers.length === 0) this.data.customers = initialCustomers;
        if (!Array.isArray(this.data.enquiries)) this.data.enquiries = [];
        if (!this.data.invoices) this.data.invoices = initialInvoices;
        if (!this.data.dispatches) this.data.dispatches = initialDispatches;
        if (!this.data.payments) this.data.payments = initialPayments;
        if (!this.data.stockTransactions) this.data.stockTransactions = initialStockTransactions;
        if (!this.data.businessSettings || !this.data.businessSettings.companyName) this.data.businessSettings = initialBusinessSettings;
      } else {
        this.resetToDefaults();
      }
    } catch (err) {
      console.error('Error initializing store from db.json, falling back to defaults:', err.message);
      this.resetToDefaults();
    }
  }

  resetToDefaults() {
    this.data = {
      users: [...initialUsers],
      products: [...initialProducts],
      customers: [...initialCustomers],
      enquiries: [],
      invoices: [...initialInvoices],
      dispatches: [...initialDispatches],
      payments: [...initialPayments],
      stockTransactions: [...initialStockTransactions],
      businessSettings: { ...initialBusinessSettings }
    };
    this.persist();
  }

  persist() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error persisting store to disk:', err.message);
    }
  }

  // USERS
  getUsers() {
    return this.data.users;
  }

  getUserById(id) {
    return this.data.users.find((u) => u.id === id);
  }

  getUserByEmail(email) {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(userData) {
    const newUser = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      ...userData
    };
    this.data.users.push(newUser);
    this.persist();
    return newUser;
  }

  updateUser(id, updates) {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.persist();
    return this.data.users[idx];
  }

  deleteUser(id) {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    this.data.users.splice(idx, 1);
    this.persist();
    return true;
  }

  // PRODUCTS
  getProducts() {
    return this.data.products;
  }

  getProductById(id) {
    return this.data.products.find((p) => p.id === id || p.sku === id);
  }

  createProduct(productData) {
    const newProduct = {
      id: `PRD-${Date.now().toString().slice(-4)}`,
      isActive: true,
      stock: Number(productData.stock || 0),
      price: Number(productData.price || 0),
      costPrice: Number(productData.costPrice || 0),
      lowStockThreshold: Number(productData.lowStockThreshold || 100),
      caseUnits: Number(productData.caseUnits || 12),
      createdAt: new Date().toISOString(),
      ...productData
    };
    this.data.products.push(newProduct);

    // Record initial stock transaction if stock > 0
    if (newProduct.stock > 0) {
      this.recordStockTransaction({
        productId: newProduct.id,
        productName: newProduct.name,
        size: newProduct.size,
        type: 'Stock-In',
        quantity: newProduct.stock,
        previousStock: 0,
        newStock: newProduct.stock,
        referenceId: 'INITIAL-STOCK',
        notes: 'Initial inventory entry for new product',
        performedBy: 'Admin'
      });
    }

    this.persist();
    return newProduct;
  }

  updateProduct(id, updates) {
    const idx = this.data.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    const oldProduct = this.data.products[idx];
    const prevStock = Number(oldProduct.stock);
    const newStock = updates.stock !== undefined ? Number(updates.stock) : prevStock;

    if (updates.stock !== undefined && newStock !== prevStock) {
      const diff = newStock - prevStock;
      this.recordStockTransaction({
        productId: oldProduct.id,
        productName: updates.name || oldProduct.name,
        size: updates.size || oldProduct.size,
        type: diff > 0 ? 'Stock-In' : 'Adjustment',
        quantity: diff,
        previousStock: prevStock,
        newStock: newStock,
        referenceId: 'MANUAL-ADJUSTMENT',
        notes: updates.reason || 'Manual stock update in product management',
        performedBy: updates.updatedBy || 'Staff'
      });
    }

    this.data.products[idx] = {
      ...oldProduct,
      ...updates,
      price: updates.price !== undefined ? Number(updates.price) : oldProduct.price,
      stock: newStock
    };

    this.persist();
    return this.data.products[idx];
  }

  deleteProduct(id) {
    const idx = this.data.products.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    // Soft delete or remove
    this.data.products[idx].isActive = false;
    this.persist();
    return true;
  }

  // CUSTOMERS
  getCustomers() {
    return this.data.customers;
  }

  getCustomerById(id) {
    return this.data.customers.find((c) => c.id === id || c.customerId === id);
  }

  createCustomer(custData) {
    const nextNum = this.data.customers.length + 1001;
    const newCustomer = {
      id: `CUST-${nextNum}`,
      customerId: custData.customerId || `CUST-${nextNum}`,
      outstandingBalance: 0,
      creditLimit: Number(custData.creditLimit || 50000),
      isActive: true,
      createdAt: new Date().toISOString(),
      ...custData
    };
    this.data.customers.push(newCustomer);
    this.persist();
    return newCustomer;
  }

  updateCustomer(id, updates) {
    const idx = this.data.customers.findIndex((c) => c.id === id || c.customerId === id);
    if (idx === -1) return null;
    this.data.customers[idx] = { ...this.data.customers[idx], ...updates };
    this.persist();
    return this.data.customers[idx];
  }

  // PUBLIC ENQUIRIES
  getEnquiries() {
    return this.data.enquiries || [];
  }

  createEnquiry(enquiryData) {
    const nextSeq = (this.data.enquiries || []).length + 1;
    const enquiry = {
      id: `ENQ-${new Date().getFullYear()}-${String(nextSeq).padStart(4, '0')}`,
      status: 'new',
      name: String(enquiryData.name || '').trim(),
      companyName: String(enquiryData.companyName || '').trim(),
      phone: String(enquiryData.phone || '').trim(),
      email: String(enquiryData.email || '').trim(),
      bottleSize: String(enquiryData.bottleSize || '').trim(),
      estimatedQuantity: Number(enquiryData.estimatedQuantity || 0),
      monthlyVolume: String(enquiryData.monthlyVolume || '').trim(),
      deliveryCity: String(enquiryData.deliveryCity || '').trim(),
      deliveryAddress: String(enquiryData.deliveryAddress || '').trim(),
      message: String(enquiryData.message || '').trim(),
      source: String(enquiryData.source || 'website'),
      createdAt: new Date().toISOString()
    };
    if (!this.data.enquiries) this.data.enquiries = [];
    this.data.enquiries.unshift(enquiry);
    this.persist();
    return enquiry;
  }

  // INVOICES
  getInvoices() {
    return this.data.invoices;
  }

  getInvoiceById(id) {
    return this.data.invoices.find((i) => i.id === id || i.invoiceNumber === id);
  }

  createInvoice(invoiceData) {
    const nextSeq = this.data.invoices.length + 1;
    const invNum = `${this.data.businessSettings.invoicePrefix || 'INV-2026-'}${String(nextSeq).padStart(3, '0')}`;

    const subtotal = Number(invoiceData.subtotal || 0);
    // Percentage discount calculation:
    const discountPercent = Math.min(100, Math.max(0, Number(invoiceData.discountPercent ?? invoiceData.discountPercentage ?? 0)));
    const discountAmount = Number(((subtotal * discountPercent) / 100).toFixed(2));
    const taxRate = Number(invoiceData.taxRate || 0);
    const taxAmount = Number(((subtotal - discountAmount) * (taxRate / 100)).toFixed(2));
    const grandTotal = Number((subtotal - discountAmount + taxAmount).toFixed(2));

    // Strict business rule: Full payment only, no credit, no unpaid or partial
    const paidAmount = grandTotal;
    const balanceAmount = 0;
    const paymentStatus = 'Paid';
    const paymentMethod = ['Cash', 'UPI', 'Card', 'Bank Transfer'].includes(invoiceData.paymentMethod)
      ? invoiceData.paymentMethod
      : 'Cash';

    // Resolve or auto-register customer name
    const rawCustomerName = (invoiceData.customerName || 'Walk-in Customer').trim();
    let customerId = invoiceData.customerId;
    if (!customerId) {
      const existing = this.data.customers.find((c) => c.name.toLowerCase() === rawCustomerName.toLowerCase());
      if (existing) {
        customerId = existing.id;
      } else {
        const nextCustNum = this.data.customers.length + 1001;
        const autoCust = {
          id: `CUST-${nextCustNum}`,
          customerId: `CUST-${nextCustNum}`,
          name: rawCustomerName,
          mobile: invoiceData.customerMobile || '',
          address: invoiceData.customerAddress || 'Direct Store Counter',
          customerType: 'Retailer',
          outstandingBalance: 0,
          creditLimit: 0,
          isActive: true,
          createdAt: new Date().toISOString()
        };
        this.data.customers.push(autoCust);
        customerId = autoCust.id;
      }
    }

    const newInvoice = {
      id: invNum,
      invoiceNumber: invNum,
      date: invoiceData.date || new Date().toISOString(),
      dueDate: invoiceData.date || new Date().toISOString(),
      customerId,
      customerName: rawCustomerName,
      customerMobile: invoiceData.customerMobile || '',
      customerAddress: invoiceData.customerAddress || '',
      items: invoiceData.items || [],
      subtotal,
      discountPercent,
      discountAmount,
      discount: discountAmount, // backwards compatibility
      taxRate,
      taxAmount,
      grandTotal,
      paidAmount,
      balanceAmount: 0,
      paymentStatus: 'Paid',
      paymentMethod,
      notes: invoiceData.notes || 'Full payment received at POS counter',
      createdBy: invoiceData.createdBy || 'Staff',
      createdAt: new Date().toISOString()
    };

    this.data.invoices.unshift(newInvoice);

    // Record verified full payment receipt
    this.recordPayment({
      invoiceId: newInvoice.id,
      invoiceNumber: newInvoice.invoiceNumber,
      customerId: newInvoice.customerId,
      customerName: newInvoice.customerName,
      amount: grandTotal,
      paymentMethod,
      referenceNumber: invoiceData.referenceNumber || `POS-PAY-${Date.now().toString().slice(-4)}`,
      notes: `Full payment settled at billing for ${newInvoice.invoiceNumber} via ${paymentMethod}`,
      recordedBy: newInvoice.createdBy
    }, false);

    this.persist();
    return newInvoice;
  }

  updateInvoicePayment(invoiceId, paymentAmount, paymentMethod, referenceNumber, notes, recordedBy) {
    const inv = this.getInvoiceById(invoiceId);
    if (!inv) return null;

    const pay = Number(paymentAmount);
    inv.paidAmount = Number((Number(inv.paidAmount || 0) + pay).toFixed(2));
    inv.balanceAmount = Number(Math.max(0, Number(inv.grandTotal) - Number(inv.paidAmount)).toFixed(2));

    if (inv.paidAmount >= inv.grandTotal) {
      inv.paymentStatus = 'Paid';
    } else if (inv.paidAmount > 0) {
      inv.paymentStatus = 'Partially Paid';
    } else {
      inv.paymentStatus = 'Unpaid';
    }

    // Update customer balance
    const customer = this.getCustomerById(inv.customerId);
    if (customer) {
      customer.outstandingBalance = Number(Math.max(0, Number(customer.outstandingBalance || 0) - pay).toFixed(2));
    }

    // Record payment receipt
    const paymentReceipt = this.recordPayment({
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      customerId: inv.customerId,
      customerName: inv.customerName,
      amount: pay,
      paymentMethod: paymentMethod || 'Cash',
      referenceNumber: referenceNumber || '',
      notes: notes || `Payment recorded for ${inv.invoiceNumber}`,
      recordedBy: recordedBy || 'Staff'
    }, false);

    this.persist();
    return { invoice: inv, payment: paymentReceipt };
  }

  // DISPATCHES (CORE FEATURE)
  getDispatches() {
    return this.data.dispatches;
  }

  getDispatchById(id) {
    return this.data.dispatches.find((d) => d.id === id || d.dispatchNumber === id);
  }

  createDispatch(dispatchData) {
    // 1. STOCK VALIDATION: Verify every product has enough stock!
    for (const item of dispatchData.items || []) {
      const product = this.getProductById(item.productId);
      if (!product) {
        throw new Error(`Product not found: ${item.productName || item.productId}`);
      }
      const qtyToDispatch = Number(item.dispatchedQuantity || 0);
      if (qtyToDispatch <= 0) {
        throw new Error(`Dispatched quantity must be greater than 0 for ${product.name}`);
      }
      if (product.stock < qtyToDispatch) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available stock: ${product.stock} units, Requested: ${qtyToDispatch} units.`
        );
      }
    }

    // 2. GENERATE DISPATCH RECORD
    const nextSeq = this.data.dispatches.length + 1;
    const dspNum = `${this.data.businessSettings.dispatchPrefix || 'DSP-2026-'}${String(nextSeq).padStart(3, '0')}`;

    // Calculate status based on items
    let allCompleted = true;
    let anyDispatched = false;
    const processedItems = (dispatchData.items || []).map((item) => {
      const ordered = Number(item.orderedQuantity || item.dispatchedQuantity);
      const dispatched = Number(item.dispatchedQuantity);
      const remaining = Math.max(0, ordered - dispatched);
      if (remaining > 0) allCompleted = false;
      if (dispatched > 0) anyDispatched = true;
      return {
        productId: item.productId,
        productName: item.productName,
        size: item.size,
        orderedQuantity: ordered,
        dispatchedQuantity: dispatched,
        remainingQuantity: remaining
      };
    });

    let status = 'Pending';
    if (allCompleted && anyDispatched) {
      status = 'Fully Dispatched';
    } else if (anyDispatched) {
      status = 'Partially Dispatched';
    }

    const newDispatch = {
      id: dspNum,
      dispatchNumber: dspNum,
      date: dispatchData.date || new Date().toISOString(),
      invoiceId: dispatchData.invoiceId || '',
      invoiceNumber: dispatchData.invoiceNumber || '',
      customerId: dispatchData.customerId,
      customerName: dispatchData.customerName,
      customerMobile: dispatchData.customerMobile || '',
      deliveryAddress: dispatchData.deliveryAddress || '',
      items: processedItems,
      vehicleNumber: dispatchData.vehicleNumber || '',
      driverName: dispatchData.driverName || '',
      driverPhone: dispatchData.driverPhone || '',
      staffName: dispatchData.staffName || 'Staff',
      status: dispatchData.status || status,
      notes: dispatchData.notes || '',
      createdAt: new Date().toISOString()
    };

    // 3. EXECUTE STOCK REDUCTION & RECORD STOCK TRANSACTIONS
    for (const item of processedItems) {
      const product = this.getProductById(item.productId);
      const prevStock = Number(product.stock);
      const dispatchQty = Number(item.dispatchedQuantity);
      const newStock = prevStock - dispatchQty;

      // Update product stock
      product.stock = newStock;

      // Record transaction
      this.recordStockTransaction({
        productId: product.id,
        productName: product.name,
        size: product.size,
        type: 'Dispatch',
        quantity: -dispatchQty,
        previousStock: prevStock,
        newStock: newStock,
        referenceId: newDispatch.dispatchNumber,
        notes: `Dispatched to ${newDispatch.customerName} (Vehicle: ${newDispatch.vehicleNumber || 'N/A'})`,
        performedBy: newDispatch.staffName
      });
    }

    this.data.dispatches.unshift(newDispatch);
    this.persist();
    return newDispatch;
  }

  // PAYMENTS
  getPayments() {
    return this.data.payments;
  }

  recordPayment(paymentData, updateCustomerBalance = true) {
    const nextSeq = this.data.payments.length + 1;
    const payNum = `PAY-2026-${String(nextSeq).padStart(3, '0')}`;
    const amount = Number(paymentData.amount || 0);

    const newPayment = {
      id: payNum,
      paymentReceiptNumber: payNum,
      date: paymentData.date || new Date().toISOString(),
      invoiceId: paymentData.invoiceId || '',
      invoiceNumber: paymentData.invoiceNumber || '',
      customerId: paymentData.customerId,
      customerName: paymentData.customerName,
      amount,
      paymentMethod: paymentData.paymentMethod || 'Cash',
      referenceNumber: paymentData.referenceNumber || '',
      notes: paymentData.notes || '',
      recordedBy: paymentData.recordedBy || 'Staff',
      createdAt: new Date().toISOString()
    };

    if (updateCustomerBalance) {
      const customer = this.getCustomerById(paymentData.customerId);
      if (customer) {
        customer.outstandingBalance = Number(Math.max(0, Number(customer.outstandingBalance || 0) - amount).toFixed(2));
      }

      if (paymentData.invoiceId) {
        const inv = this.getInvoiceById(paymentData.invoiceId);
        if (inv) {
          inv.paidAmount = Number((Number(inv.paidAmount || 0) + amount).toFixed(2));
          inv.balanceAmount = Number(Math.max(0, Number(inv.grandTotal) - Number(inv.paidAmount)).toFixed(2));
          if (inv.paidAmount >= inv.grandTotal) inv.paymentStatus = 'Paid';
          else if (inv.paidAmount > 0) inv.paymentStatus = 'Partially Paid';
        }
      }
    }

    this.data.payments.unshift(newPayment);
    this.persist();
    return newPayment;
  }

  // STOCK TRANSACTIONS & INVENTORY
  getStockTransactions() {
    return this.data.stockTransactions;
  }

  recordStockTransaction(txData) {
    const nextSeq = this.data.stockTransactions.length + 1;
    const txId = `STX-${String(nextSeq).padStart(4, '0')}`;

    const newTx = {
      id: txId,
      transactionId: txId,
      date: txData.date || new Date().toISOString(),
      productId: txData.productId,
      productName: txData.productName,
      size: txData.size,
      type: txData.type,
      quantity: Number(txData.quantity),
      previousStock: Number(txData.previousStock),
      newStock: Number(txData.newStock),
      referenceId: txData.referenceId || '',
      notes: txData.notes || '',
      performedBy: txData.performedBy || 'Staff',
      createdAt: new Date().toISOString()
    };

    this.data.stockTransactions.unshift(newTx);
    this.persist();
    return newTx;
  }

  recordStockIn(productId, quantity, notes, performedBy, referenceId) {
    const product = this.getProductById(productId);
    if (!product) throw new Error('Product not found');

    const qty = Number(quantity);
    if (qty <= 0) throw new Error('Stock-in quantity must be greater than 0');

    const prevStock = Number(product.stock);
    const newStock = prevStock + qty;
    product.stock = newStock;

    const tx = this.recordStockTransaction({
      productId: product.id,
      productName: product.name,
      size: product.size,
      type: 'Stock-In',
      quantity: qty,
      previousStock: prevStock,
      newStock: newStock,
      referenceId: referenceId || `STOCKIN-${Date.now().toString().slice(-4)}`,
      notes: notes || 'Production batch stock received',
      performedBy: performedBy || 'Staff'
    });

    this.persist();
    return { product, transaction: tx };
  }

  // BUSINESS SETTINGS
  getBusinessSettings() {
    return this.data.businessSettings;
  }

  updateBusinessSettings(updates) {
    this.data.businessSettings = {
      ...this.data.businessSettings,
      ...updates
    };
    this.persist();
    return this.data.businessSettings;
  }

  // SUMMARY & METRICS
  getDashboardMetrics() {
    const today = new Date().toISOString().slice(0, 10);

    // Filter today's invoices
    const todayInvoices = this.data.invoices.filter((i) => i.date && i.date.startsWith(today));
    const totalSalesToday = todayInvoices.reduce((sum, inv) => sum + Number(inv.grandTotal || 0), 0);
    const totalOrdersToday = todayInvoices.length;

    // Dispatched units count
    const totalDispatchedUnits = this.data.dispatches.reduce((sum, dsp) => {
      return sum + (dsp.items || []).reduce((sub, item) => sub + Number(item.dispatchedQuantity || 0), 0);
    }, 0);

    // Total available stock across all products
    const totalStock = this.data.products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

    // Pending payments across all invoices
    const pendingPayments = this.data.invoices.reduce((sum, inv) => sum + Number(inv.balanceAmount || 0), 0);

    // Total active customers
    const totalCustomers = this.data.customers.filter((c) => c.isActive !== false).length;

    // Low stock products
    const lowStockAlerts = this.data.products.filter((p) => Number(p.stock) <= Number(p.lowStockThreshold));

    return {
      totalSalesToday: Number(totalSalesToday.toFixed(2)),
      totalOrdersToday,
      productsDispatched: totalDispatchedUnits,
      availableStock: totalStock,
      pendingPayments: Number(pendingPayments.toFixed(2)),
      totalCustomers,
      lowStockAlerts
    };
  }
}

export const store = new Store();
export default store;
