import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { notificationsApi } from '../../api/notifications';
import { ArchitectureModal } from './ArchitectureModal';
import {
  UtensilsCrossed,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  CalendarPlus,
  BookmarkCheck,
  LayoutDashboard,
  Users,
  Grid3X3,
  Clock,
  ClipboardList,
  Network,
  BarChart3,
  MapPin,
  Settings,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, isAuthenticated, logout } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isArchOpen, setIsArchOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUnread = async () => {
      try {
        const data = await notificationsApi.getUnreadCount();
        setUnreadCount(data.unreadCount || 0);
      } catch {
        // Silently ignore if not logged in
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700 font-semibold shadow-xs'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight leading-none block">
                GourmetTable
              </span>
              <span className="text-[11px] font-semibold text-blue-600 tracking-wide uppercase">
                Hệ Thống Đặt Bàn V2
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Trang chủ
            </NavLink>

            {/* Customer links */}
            <NavLink to="/bookings/new" className={navLinkClass}>
              <CalendarPlus className="w-4 h-4 text-blue-600" />
              Đặt bàn ngay
            </NavLink>

            {isAuthenticated && (
              <NavLink to="/bookings" end className={navLinkClass}>
                <BookmarkCheck className="w-4 h-4 text-blue-600" />
                Lịch sử đặt bàn
              </NavLink>
            )}

            {/* Staff / Manager links */}
            {(role === 'STAFF' || role === 'MANAGER') && (
              <NavLink to="/staff/reservations" className={navLinkClass}>
                <ClipboardList className="w-4 h-4 text-blue-600" />
                Điều phối lễ tân
              </NavLink>
            )}

            {/* Manager specific links */}
            {role === 'MANAGER' && (
              <>
                <NavLink to="/manager/dashboard" className={navLinkClass}>
                  <LayoutDashboard className="w-4 h-4 text-blue-600" />
                  Dashboard
                </NavLink>
                <NavLink to="/manager/tables" className={navLinkClass}>
                  <Grid3X3 className="w-4 h-4 text-slate-600" />
                  Bàn
                </NavLink>
                <NavLink to="/manager/areas" className={navLinkClass}>
                  <MapPin className="w-4 h-4 text-slate-600" />
                  Khu vực
                </NavLink>
                <NavLink to="/manager/slots" className={navLinkClass}>
                  <Clock className="w-4 h-4 text-slate-600" />
                  Ca phục vụ
                </NavLink>
                <NavLink to="/manager/staff" className={navLinkClass}>
                  <Users className="w-4 h-4 text-slate-600" />
                  Nhân sự
                </NavLink>
                <NavLink to="/manager/statistics" className={navLinkClass}>
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  Thống kê
                </NavLink>
              </>
            )}
          </nav>

          {/* Right actions: Notifications & User profile */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Architecture Modal Button */}
            <button
              onClick={() => setIsArchOpen(true)}
              className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:border-blue-300 transition bg-slate-50 hover:bg-blue-50/50"
              title="Xem sơ đồ vi dịch vụ & kiểm tra hạ tầng"
            >
              <Network className="w-3.5 h-3.5 text-blue-600" />
              Sơ đồ Kiến trúc
            </button>

            {isAuthenticated ? (
              <>
                {/* Notifications Link */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100/70 transition"
                  title="Thông báo"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile Link */}
                <Link
                  to="/account"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition group bg-white"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                    {user?.fullName?.charAt(0) || <User className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-left text-xs">
                    <div className="font-semibold text-slate-800 group-hover:text-blue-700 leading-tight">
                      {user?.fullName?.split(' ')[0] || 'Tài khoản'}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono capitalize">
                      {user?.role?.toLowerCase()}
                    </div>
                  </div>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="flex sm:hidden items-center gap-2">
            {isAuthenticated && (
              <Link
                to="/notifications"
                className="relative p-2 text-slate-600"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-blue-600 rounded-full" />
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-1">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Trang chủ
          </Link>
          <Link
            to="/bookings/new"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            Đặt bàn ngay
          </Link>
          {isAuthenticated && (
            <Link
              to="/bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Lịch sử đặt bàn
            </Link>
          )}

          {(role === 'STAFF' || role === 'MANAGER') && (
            <Link
              to="/staff/reservations"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              Điều phối lễ tân
            </Link>
          )}

          {role === 'MANAGER' && (
            <>
              <Link
                to="/manager/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Dashboard
              </Link>
              <Link
                to="/manager/tables"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Quản lý Bàn
              </Link>
              <Link
                to="/manager/areas"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Khu vực
              </Link>
              <Link
                to="/manager/slots"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Ca phục vụ
              </Link>
              <Link
                to="/manager/staff"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Nhân sự
              </Link>
              <Link
                to="/manager/statistics"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Thống kê
              </Link>
            </>
          )}

          {isAuthenticated && (
            <Link
              to="/notifications/preferences"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              Cài đặt thông báo
            </Link>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <User className="w-4 h-4 text-blue-600" />
                  {user?.fullName} ({role})
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-xs font-medium text-rose-600"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <div className="w-full flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2 text-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2 text-center rounded-lg bg-blue-600 text-white text-sm font-semibold"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Architecture Modal */}
      <ArchitectureModal
        isOpen={isArchOpen}
        onClose={() => setIsArchOpen(false)}
      />
    </header>
  );
};
