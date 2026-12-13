import store from '../services/store.js';

export const getInvoices = (req, res) => {
  try {
    let invoices = store.getInvoices();
    const { status, customerId, search, startDate, endDate } = req.query;

    if (status) {
      invoices = invoices.filter((i) => i.paymentStatus.toLowerCase() === status.toLowerCase());
    }

    if (customerId) {
      invoices = invoices.filter((i) => i.customerId === customerId);
    }

    if (startDate) {
      invoices = invoices.filter((i) => i.date >= startDate);
    }

    if (endDate) {
      invoices = invoices.filter((i) => i.date <= endDate);
    }

    if (search) {
      const q = search.toLowerCase();
      invoices = invoices.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(q) ||
          i.customerName.toLowerCase().includes(q) ||
          i.customerMobile.includes(q)
      );
    }

    return res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getInvoiceById = (req, res) => {
  try {
    const invoice = store.getInvoiceById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const settings = store.getBusinessSettings();
    return res.json({ success: true, data: { ...invoice, businessSettings: settings } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createInvoice = (req, res) => {
  try {
    const {
      customerId,
      customerName,
      customerMobile,
      customerAddress,
      items,
      discountPercent = 0,
      discountPercentage,
      taxRate = 0,
      paymentMethod = 'Cash',
      referenceNumber,
      notes,
      dueDate
    } = req.body;

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ success: false, message: 'Customer name is required.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one product item is required.' });
    }

    // Process items & recalculate subtotal server-side
    let calculatedSubtotal = 0;
    const processedItems = items.map((item) => {
      const product = store.getProductById(item.productId);
      const unitPrice = product ? Number(product.price) : Number(item.unitPrice || 0);
      const quantity = Math.max(1, Number(item.quantity || 1));
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      calculatedSubtotal += lineTotal;

      return {
        productId: item.productId,
        productName: product ? product.name : item.productName,
        size: product ? product.size : item.size || '1 Litre',
        quantity,
        unitPrice,
        total: lineTotal
      };
    });

    const parsedDiscountPercent = Math.min(100, Math.max(0, Number(discountPercent ?? discountPercentage ?? 0)));

    const newInvoice = store.createInvoice({
      customerId,
      customerName: customerName.trim(),
      customerMobile: (customerMobile || '').trim(),
      customerAddress: (customerAddress || '').trim(),
      items: processedItems,
      subtotal: calculatedSubtotal,
      discountPercent: parsedDiscountPercent,
      taxRate: Number(taxRate || 0),
      paymentMethod: ['Cash', 'UPI', 'Card', 'Bank Transfer'].includes(paymentMethod) ? paymentMethod : 'Cash',
      referenceNumber,
      notes,
      dueDate,
      createdBy: req.user ? req.user.name : 'Staff'
    });

    return res.status(201).json({
      success: true,
      message: 'Invoice generated and paid in full successfully',
      data: newInvoice
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const recordInvoicePayment = (req, res) => {
  try {
    const { amount, paymentMethod, referenceNumber, notes } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid payment amount is required.' });
    }

    const result = store.updateInvoicePayment(
      req.params.id,
      amount,
      paymentMethod,
      referenceNumber,
      notes,
      req.user ? req.user.name : 'Staff'
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    return res.json({
      success: true,
      message: 'Payment recorded successfully',
      data: result
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
