import store from '../services/store.js';

export const createEnquiry = (req, res) => {
  try {
    const { name, phone, email, bottleSize, message } = req.body;
    if (!String(name || '').trim() || !String(phone || '').trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone number are required.'
      });
    }

    const enquiry = store.createEnquiry({
      ...req.body,
      email: email || '',
      bottleSize: bottleSize || '',
      message: message || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully',
      data: enquiry
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
