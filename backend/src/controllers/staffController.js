import bcrypt from 'bcryptjs';
import store from '../services/store.js';

export const getStaffList = (req, res) => {
  try {
    const users = store.getUsers().map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      status: u.status,
      createdAt: u.createdAt
    }));
    return res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createStaff = (req, res) => {
  try {
    const { name, email, password, role = 'staff', phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const existing = store.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newUser = store.createUser({
      name,
      email,
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'staff',
      phone: phone || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Staff account created successfully',
      data: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        status: newUser.status,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleStaffStatus = (req, res) => {
  try {
    const user = store.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    // Do not allow deactivating primary admin
    if (user.email === 'admin@suraksha.com') {
      return res.status(400).json({ success: false, message: 'Primary administrator cannot be deactivated.' });
    }

    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    const updated = store.updateUser(user.id, { status: newStatus });

    return res.json({
      success: true,
      message: `Staff account status changed to ${newStatus}`,
      data: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        status: updated.status
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
