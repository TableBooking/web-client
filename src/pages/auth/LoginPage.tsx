import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { UtensilsCrossed, Lock, Mail, ArrowRight, UserCheck, ShieldCheck, Crown } from 'lucide-react';
import type { Role } from '../../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, quickLogin, isLoading, isAuthenticated } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already logged in, redirect
  const from = (location.state as any)?.from?.pathname || '/';

  if (isAuthenticated) {
    navigate(from, { replace: true });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      await login({ email, password });
      toast.success('Đăng nhập thành công!');
      navigate(from, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Sai thông tin đăng nhập hoặc tài khoản bị khóa.');
    }
  };

  const handleQuickLogin = async (role: Role) => {
    setErrorMessage(null);
    try {
      await quickLogin(role);
      toast.success(`Đăng nhập vai trò ${role} thành công!`);
      navigate(from, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Lỗi đăng nhập nhanh');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 items-center justify-center text-white shadow-lg shadow-blue-500/25 mb-4">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Đăng nhập</h2>
          <p className="text-sm text-slate-500 mt-2">
            Đăng nhập để đặt bàn, xem trạng thái hoặc quản lý vận hành
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium animate-in fade-in">
            {errorMessage}
          </div>
        )}

        {/* Demo Fast Login Buttons */}
        <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 space-y-2.5">
          <p className="text-xs font-semibold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            Tài khoản dùng thử (Chỉ cần 1 click):
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('CUSTOMER')}
              disabled={isLoading}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-blue-200 text-slate-900 hover:bg-blue-50 hover:border-blue-400 transition text-center shadow-xs"
            >
              <UserCheck className="w-4 h-4 text-blue-600 mb-1" />
              <span className="text-xs font-bold leading-tight">Khách</span>
              <span className="text-[10px] text-slate-400 truncate max-w-[85px]">guest@...</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('STAFF')}
              disabled={isLoading}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-blue-200 text-slate-900 hover:bg-blue-50 hover:border-blue-400 transition text-center shadow-xs"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-600 mb-1" />
              <span className="text-xs font-bold leading-tight">Lễ tân</span>
              <span className="text-[10px] text-slate-400 truncate max-w-[85px]">staff@...</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('MANAGER')}
              disabled={isLoading}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-purple-200 text-slate-900 hover:bg-purple-50 hover:border-purple-400 transition text-center shadow-xs"
            >
              <Crown className="w-4 h-4 text-purple-600 mb-1" />
              <span className="text-xs font-bold leading-tight">Quản lý</span>
              <span className="text-[10px] text-slate-400 truncate max-w-[85px]">manager@...</span>
            </button>
          </div>
        </div>

        {/* Regular Login Form */}
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email đăng nhập
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="guest@example.test"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-600/20 transition disabled:opacity-50"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <span>Đăng nhập</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Chưa có tài khoản khách?{' '}
            <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700">
              Đăng ký ngay
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
