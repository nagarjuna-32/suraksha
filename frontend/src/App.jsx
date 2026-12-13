import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { BusinessProvider } from './context/BusinessContext.jsx';

// Layouts
import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

// Public Pages
import Home from './pages/public/Home.jsx';
import About from './pages/public/About.jsx';
import Products from './pages/public/Products.jsx';
import Contact from './pages/public/Contact.jsx';

// Auth Page
import Login from './pages/auth/Login.jsx';

// Admin / Staff Management Pages
import Dashboard from './pages/admin/Dashboard.jsx';
import ProductsAdmin from './pages/admin/ProductsAdmin.jsx';
import InventoryAdmin from './pages/admin/InventoryAdmin.jsx';
import CustomersAdmin from './pages/admin/CustomersAdmin.jsx';
import BillingAdmin from './pages/admin/BillingAdmin.jsx';
import DispatchAdmin from './pages/admin/DispatchAdmin.jsx';
import PaymentsAdmin from './pages/admin/PaymentsAdmin.jsx';
import ReportsAdmin from './pages/admin/ReportsAdmin.jsx';
import StaffAdmin from './pages/admin/StaffAdmin.jsx';
import SettingsAdmin from './pages/admin/SettingsAdmin.jsx';

// Protected Admin-Only Route Wrapper
const AdminRoute = ({ children }) => {
  const { isAdmin } = useAuth();
  if (!isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
};

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BusinessProvider>
          <Routes>
            {/* Public Business Website */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="products" element={<Products />} />
              <Route path="contact" element={<Contact />} />
            </Route>

            {/* Private Portal Auth */}
            <Route path="/admin/login" element={<Login />} />
            <Route path="/login" element={<Navigate to="/admin/login" replace />} />

            {/* Private Admin & Staff Management Portal */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<ProductsAdmin />} />
              <Route path="inventory" element={<InventoryAdmin />} />
              <Route path="customers" element={<CustomersAdmin />} />
              <Route path="billing" element={<BillingAdmin />} />
              <Route path="dispatch" element={<DispatchAdmin />} />
              <Route path="payments" element={<PaymentsAdmin />} />
              <Route path="reports" element={<ReportsAdmin />} />

              {/* Admin Only Routes */}
              <Route
                path="staff"
                element={
                  <AdminRoute>
                    <StaffAdmin />
                  </AdminRoute>
                }
              />
              <Route
                path="settings"
                element={
                  <AdminRoute>
                    <SettingsAdmin />
                  </AdminRoute>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BusinessProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
