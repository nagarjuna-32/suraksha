import store from '../services/store.js';

export const getCustomers = (req, res) => {
  try {
    let customers = store.getCustomers();
    const { type, search, activeOnly } = req.query;

    if (activeOnly === 'true') {
      customers = customers.filter((c) => c.isActive !== false);
    }

    if (type) {
      customers = customers.filter((c) => c.customerType.toLowerCase() === type.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      customers = customers.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.customerId.toLowerCase().includes(q) ||
          c.mobile.includes(q) ||
          (c.contactPerson && c.contactPerson.toLowerCase().includes(q))
      );
    }

    return res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerById = (req, res) => {
  try {
    const customer = store.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Attach transaction history
    const customerInvoices = store.getInvoices().filter((i) => i.customerId === customer.id || i.customerId === customer.customerId);
    const customerDispatches = store.getDispatches().filter((d) => d.customerId === customer.id || d.customerId === customer.customerId);
    const customerPayments = store.getPayments().filter((p) => p.customerId === customer.id || p.customerId === customer.customerId);

    return res.json({
      success: true,
      data: {
        ...customer,
        invoices: customerInvoices,
        dispatches: customerDispatches,
        payments: customerPayments
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCustomer = (req, res) => {
  try {
    const { name, mobile, address, customerType, contactPerson, email, city, state, pincode, creditLimit } = req.body;
    if (!name || !mobile || !address) {
      return res.status(400).json({ success: false, message: 'Business/Customer name, mobile number, and address are required.' });
    }

    const newCustomer = store.createCustomer({
      name,
      mobile,
      address,
      customerType: customerType || 'Retailer',
      contactPerson: contactPerson || '',
      email: email || '',
      city: city || 'Mumbai',
      state: state || 'Maharashtra',
      pincode: pincode || '',
      creditLimit: Number(creditLimit || 50000)
    });

    return res.status(201).json({ success: true, message: 'Customer added successfully', data: newCustomer });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCustomer = (req, res) => {
  try {
    const updated = store.updateCustomer(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    return res.json({ success: true, message: 'Customer details updated successfully', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
