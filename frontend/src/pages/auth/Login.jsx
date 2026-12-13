import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Droplet, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, Sparkles, UserCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useBusiness } from '../../context/BusinessContext.jsx';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useBusiness();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        showToast(`Welcome back, ${result.user.name} (${result.user.role})!`, 'success');
        navigate(from, { replace: true });
      } else {
        setErrorMessage(result.message || 'Invalid email or password.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Connection error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1-Click Quick Fill for Demo Presentation
  const handleQuickFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-950 via-ocean-900 to-slate-950 text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-ocean-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center space-y-3">
        {/* Brand Icon */}
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-ocean-600 flex items-center justify-center text-white shadow-xl shadow-cyan-500/25 group-hover:scale-105 transition-transform">
            <Droplet className="w-7 h-7 fill-white" />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Suraksha Staff & Admin Portal
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Packaged Drinking Water Manufacturing & Supply Management
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-white/95 backdrop-blur-xl py-8 px-6 sm:px-10 rounded-3xl shadow-2xl border border-white/20 text-slate-900 space-y-6">
          {/* Demo Account Quick-Fill Selector Banner */}
          <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 text-xs space-y-2.5">
            <div className="flex items-center justify-between text-cyan-900 font-bold">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-600" />
                <span>Prototype Demonstration Accounts:</span>
              </span>
              <span className="text-[10px] uppercase font-semibold text-cyan-700 bg-cyan-100 px-2 py-0.5 rounded-full">
                1-Click Login
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {/* Admin Button */}
              <button
                type="button"
                onClick={() => handleQuickFill('admin@suraksha.com', 'admin123')}
                className="p-2.5 rounded-xl border border-ocean-300 bg-white hover:bg-ocean-100/60 text-left transition-colors group"
              >
                <div className="font-bold text-ocean-900 text-xs flex items-center justify-between">
                  <span>Admin Role</span>
                  <span className="text-[10px] text-amber-600 font-bold">Full Access</span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono truncate mt-0.5">admin@suraksha.com</div>
              </button>

              {/* Staff Button */}
              <button
                type="button"
                onClick={() => handleQuickFill('staff@suraksha.com', 'staff123')}
                className="p-2.5 rounded-xl border border-cyan-300 bg-white hover:bg-cyan-100/60 text-left transition-colors group"
              >
                <div className="font-bold text-cyan-900 text-xs flex items-center justify-between">
                  <span>Staff Role</span>
                  <span className="text-[10px] text-emerald-600 font-bold">Operations</span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono truncate mt-0.5">staff@suraksha.com</div>
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Authorized Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@suraksha.com or staff@suraksha.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl text-white font-bold text-sm bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-700 hover:to-cyan-700 shadow-lg shadow-ocean-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Authenticating Session...</span>
                ) : (
                  <>
                    <span>Enter Management Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Public Return Link */}
          <div className="pt-2 text-center border-t border-slate-100">
            <Link
              to="/"
              className="text-xs text-slate-500 hover:text-ocean-600 transition-colors inline-flex items-center gap-1 font-medium"
            >
              <span>← Return to Public Website</span>
            </Link>
          </div>
        </div>

        {/* Security disclaimer */}
        <p className="mt-4 text-center text-[11px] text-slate-500">
          Confidential internal system. Role-based access control (RBAC) enforced.
        </p>
      </div>
    </div>
  );
};

export default Login;
