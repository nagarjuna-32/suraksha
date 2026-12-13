import store from '../services/store.js';

export const getSettings = (req, res) => {
  try {
    const settings = store.getBusinessSettings();
    return res.json({ success: true, data: settings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = (req, res) => {
  try {
    const updated = store.updateBusinessSettings(req.body);
    return res.json({ success: true, message: 'Business settings updated successfully', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getDashboardSummary = (req, res) => {
  try {
    const metrics = store.getDashboardMetrics();
    const invoices = store.getInvoices().slice(0, 5);
    const dispatches = store.getDispatches().slice(0, 5);
    const payments = store.getPayments().slice(0, 5);

    return res.json({
      success: true,
      data: {
        metrics,
        recentInvoices: invoices,
        recentDispatches: dispatches,
        recentPayments: payments
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
