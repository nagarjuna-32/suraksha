import store from '../services/store.js';

export const getPayments = (req, res) => {
  try {
    let payments = store.getPayments();
    const { customerId, method, search } = req.query;

    if (customerId) {
      payments = payments.filter((p) => p.customerId === customerId);
    }

    if (method) {
      payments = payments.filter((p) => p.paymentMethod.toLowerCase() === method.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      payments = payments.filter(
        (p) =>
          p.paymentReceiptNumber.toLowerCase().includes(q) ||
          p.customerName.toLowerCase().includes(q) ||
          (p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(q)) ||
          (p.referenceNumber && p.referenceNumber.toLowerCase().includes(q))
      );
    }

    return res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const recordPayment = (req, res) => {
  try {
    const { customerId, customerName, invoiceId, invoiceNumber, amount, paymentMethod, referenceNumber, notes } = req.body;

    if (!customerId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Customer ID and a positive payment amount are required.' });
    }

    const customer = store.getCustomerById(customerId);
    const resolvedCustomerName = customerName || (customer ? customer.name : 'Unknown Customer');

    const paymentReceipt = store.recordPayment({
      customerId,
      customerName: resolvedCustomerName,
      invoiceId: invoiceId || '',
      invoiceNumber: invoiceNumber || '',
      amount: Number(amount),
      paymentMethod: paymentMethod || 'Cash',
      referenceNumber: referenceNumber || '',
      notes: notes || 'Direct payment settlement',
      recordedBy: req.user ? req.user.name : 'Staff'
    }, true);

    return res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: paymentReceipt
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
