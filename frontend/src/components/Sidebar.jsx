import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Boxes,
  Users,
  FileText,
  Truck,
  CreditCard,
  BarChart3,
  UserCheck,
  Settings,
  LogOut,
  Droplet,
  Globe,
  ChevronRight,
  ShieldCheck,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Billing', path: '/admin/billing', icon: FileText },
    {
      name: 'Dispatch Management',
      path: '/admin/dispatch',
      icon: Truck,
      highlight: true
    },
    { name: 'Payments', path: '/admin/payments', icon: CreditCard },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
    ...(isAdmin ? [{ name: 'Staff Management', path: '/admin/staff', icon: UserCheck }] : []),
    ...(isAdmin ? [{ name: 'Settings', path: '/admin/settings', icon: Settings }] : [])
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-gradient-to-b from-ocean-950 via-ocean-900 to-slate-950 text-slate-300 flex flex-col border-r border-ocean-800/80 shadow-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="p-6 border-b border-ocean-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-ocean-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
              <Droplet className="w-6 h-6 fill-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white block">Suraksha Portal</span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-cyan-400">
                Manufacturing & Supply
              </span>
            </div>
          </div>
        </div>

        {/* User Role Card */}
        <div className="px-6 py-4 mx-4 mt-4 rounded-xl bg-ocean-900/60 border border-ocean-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-sm border border-cyan-400/30">
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'Authorized Staff'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    isAdmin ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  {user?.role || 'Staff'} Account
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 mb-2">
            Operations & Management
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-ocean-600 text-white shadow-lg shadow-cyan-500/20'
                      : item.highlight
                      ? 'text-cyan-300 hover:bg-ocean-800/60 hover:text-white'
                      : 'text-slate-300 hover:bg-ocean-800/50 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 shrink-0 opacity-80 group-hover:opacity-100" />
                  <span>{item.name}</span>
                </div>
                {item.highlight && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                    CORE
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-ocean-800/60 space-y-2">
          {/* Link to public website */}
          <NavLink
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-cyan-300 hover:bg-ocean-900/60 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>Public Website</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5" />
          </NavLink>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
