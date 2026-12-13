import store from '../services/store.js';

export const getDispatches = (req, res) => {
  try {
    let dispatches = store.getDispatches();
    const { status, customerId, search, invoiceNumber } = req.query;

    if (status) {
      dispatches = dispatches.filter((d) => d.status.toLowerCase() === status.toLowerCase());
    }

    if (customerId) {
      dispatches = dispatches.filter((d) => d.customerId === customerId);
    }

    if (invoiceNumber) {
      dispatches = dispatches.filter((d) => d.invoiceNumber === invoiceNumber);
    }

    if (search) {
      const q = search.toLowerCase();
      dispatches = dispatches.filter(
        (d) =>
          d.dispatchNumber.toLowerCase().includes(q) ||
          d.customerName.toLowerCase().includes(q) ||
          (d.vehicleNumber && d.vehicleNumber.toLowerCase().includes(q)) ||
          (d.driverName && d.driverName.toLowerCase().includes(q))
      );
    }

    return res.json({ success: true, count: dispatches.length, data: dispatches });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getDispatchById = (req, res) => {
  try {
    const dispatch = store.getDispatchById(req.params.id);
    if (!dispatch) {
      return res.status(404).json({ success: false, message: 'Dispatch record not found' });
    }
    return res.json({ success: true, data: dispatch });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createDispatch = (req, res) => {
  try {
    const {
      customerId,
      customerName,
      customerMobile,
      deliveryAddress,
      invoiceId,
      invoiceNumber,
      items,
      vehicleNumber,
      driverName,
      driverPhone,
      status,
      notes,
      date
    } = req.body;

    if (!customerId || !customerName || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer and at least one item to dispatch are required.'
      });
    }

    // Attempt creation in store which strictly enforces:
    // 1. Stock check: requested dispatchedQuantity <= available stock
    // 2. Decrements product stock
    // 3. Creates StockTransaction records
    const newDispatch = store.createDispatch({
      customerId,
      customerName,
      customerMobile,
      deliveryAddress,
      invoiceId,
      invoiceNumber,
      items,
      vehicleNumber,
      driverName,
      driverPhone,
      status,
      notes,
      date: date || new Date().toISOString(),
      staffName: req.user ? req.user.name : 'Staff'
    });

    return res.status(201).json({
      success: true,
      message: 'Dispatch recorded successfully and product stock updated in real time.',
      data: newDispatch
    });
  } catch (error) {
    // If insufficient stock or validation error, return clear message with status 400
    return res.status(400).json({ success: false, message: error.message });
  }
};
