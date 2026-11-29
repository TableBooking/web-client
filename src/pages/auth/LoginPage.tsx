import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { features } from '../../config';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { UtensilsCrossed, Lock, Mail, ArrowRight, UserCheck, ShieldCheck, Crown } from 'lucide-react';
import type { Role } from '../../types';
import { defaultRoute, returnPath } from '../../utils/navigation.ts';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, quickLogin, isLoading, isAuthenticated, role } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already logged in, redirect
  const requestedPath = returnPath(location.state);
  const from = requestedPath || defaultRoute(role);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      await login({ email, password });
      toast.success("Signed in successfully.");
      navigate(requestedPath || defaultRoute(useAuthStore.getState().role), { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || "Unable to sign in. Check your details or contact the restaurant if your account is inactive.");
    }
  };

  const handleQuickLogin = async (role: Role) => {
    setErrorMessage(null);
    try {
      await quickLogin(role);
      toast.success(`Signed in as ${role} successfully.`);
      navigate(requestedPath || defaultRoute(role), { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || "Unable to use the demo account.");
    }
  };

  return (
    <div className="auth-page site-container app-content flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="app-page-header">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-600 items-center justify-center text-white mb-4">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <h1 className="app-page-title">Sign in</h1>
          <p className="text-sm text-ink-500 mt-2">
            Sign in to request a table and follow your reservations.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium animate-in fade-in">
            {errorMessage}
          </div>
        )}

        {/* Demo Fast Login Buttons */}
        {features.mock && <div className="bg-brand-50/70 border border-brand-200/80 rounded-2xl p-4 space-y-2.5">
          <p className="text-sm font-semibold text-brand-900 flex items-center gap-1.5">
            Try a demo account:
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('CUSTOMER')}
              disabled={isLoading}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-brand-200 text-ink-900 hover:bg-brand-50 hover:border-brand-400 transition text-center shadow-xs"
            >
              <UserCheck className="w-4 h-4 text-brand-600 mb-1" />
              <span className="text-sm font-semibold leading-tight">Customer</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('STAFF')}
              disabled={isLoading}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-brand-200 text-ink-900 hover:bg-brand-50 hover:border-brand-400 transition text-center shadow-xs"
            >
              <ShieldCheck className="w-4 h-4 text-brand-600 mb-1" />
              <span className="text-sm font-semibold leading-tight">Staff</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('MANAGER')}
              disabled={isLoading}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-brand-200 text-ink-900 hover:bg-brand-50 hover:border-brand-400 transition text-center shadow-xs"
            >
              <Crown className="w-4 h-4 text-brand-600 mb-1" />
              <span className="text-sm font-semibold leading-tight">Manager</span>
            </button>
          </div>
        </div>}

        {/* Regular Login Form */}
        <form onSubmit={handleSubmit} className="app-panel p-6 sm:p-8 space-y-5">
          <div>
            <label htmlFor="login-email" className="app-label block mb-2">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                aria-label="Email address"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="guest@example.test"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="app-label block mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                aria-label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="site-button site-button-primary w-full"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="text-center text-sm text-ink-500 pt-2 border-t border-ink-100">
            New to GourmetTable?{' '}
            <Link to="/register" state={location.state} className="font-medium text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
