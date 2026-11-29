import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { returnPath } from '../../utils/navigation.ts';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { UtensilsCrossed, User, Mail, Lock, Phone, ArrowRight } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, isLoading } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage("Use a password with at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("The passwords don’t match.");
      return;
    }

    try {
      await register({
        fullName,
        email,
        phone: phone || undefined,
        password,
      });
      toast.success("Your account is ready.");
      navigate(returnPath(location.state) || '/bookings/new', { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || "We couldn’t create your account. Check your details and try again.");
    }
  };

  return (
    <div className="auth-page site-container app-content flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="app-page-header">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-600 items-center justify-center text-white mb-4">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <h1 className="app-page-title">Create your account</h1>
          <p className="text-sm text-ink-500 mt-2">
            Request a table, follow updates, and keep your reservation history in one place.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium animate-in fade-in">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="app-panel p-6 sm:p-8 space-y-5">
          <div>
            <label htmlFor="register-name" className="app-label block text-sm font-semibold text-ink-700 mb-1.5">
              Full name
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="register-name"
                autoComplete="name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Alex Morgan"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <div>
            <label htmlFor="register-email" className="app-label block text-sm font-semibold text-ink-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="register-email"
                autoComplete="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="guest@example.com"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <div>
            <label htmlFor="register-phone" className="app-label block text-sm font-semibold text-ink-700 mb-1.5">
              Phone number
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="register-phone"
                autoComplete="tel"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0901234567"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <div>
            <label htmlFor="register-password" className="app-label block text-sm font-semibold text-ink-700 mb-1.5">
              Password (at least 8 characters)
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="register-password"
                autoComplete="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <div>
            <label htmlFor="register-confirm-password" className="app-label block text-sm font-semibold text-ink-700 mb-1.5">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="register-confirm-password"
                autoComplete="new-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="site-button site-button-primary w-full"
            >
              {isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="text-center text-sm text-ink-500 pt-2 border-t border-ink-100">
            Already have an account?{' '}
            <Link to="/login" state={location.state} className="font-medium text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
