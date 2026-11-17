import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationsApi } from '../../api/notifications';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { Modal } from '../../components/ui/Modal';
import type { NotificationItem, NotificationPreferences, PageMeta } from '../../types';
import {
  Bell,
  Check,
  CheckCheck,
  Settings,
  Mail,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadOnly, setUnreadOnly] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [meta, setMeta] = useState<PageMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Preferences Modal
  const [isPrefModalOpen, setIsPrefModalOpen] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailEnabled: true,
    inAppEnabled: true,
  });
  const [isSavingPref, setIsSavingPref] = useState(false);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await notificationsApi.getMine({
        unreadOnly,
        page,
        limit: 10,
      });
      setNotifications(res.data);
      setMeta(res.meta);
      if (res.unreadCount !== undefined) {
        setUnreadCount(res.unreadCount);
      }
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPreferences = async () => {
    try {
      const p = await notificationsApi.getPreferences();
      setPreferences(p);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [unreadOnly, page]);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      toast.success('Đã đánh dấu đã đọc');
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi cập nhật thông báo');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi cập nhật thông báo');
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPref(true);
    try {
      const updated = await notificationsApi.updatePreferences(preferences);
      setPreferences(updated);
      toast.success('Cập nhật tùy chọn thông báo thành công!');
      setIsPrefModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || 'Không thể cập nhật tùy chọn');
    } finally {
      setIsSavingPref(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Hộp thư In-App & Email
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Thông báo của tôi
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Nhận thông báo tự động từ Notification Service qua RabbitMQ topic exchange
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" />
              Đọc tất cả ({unreadCount})
            </button>
          )}

          <Link
            to="/notifications/preferences"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
            title="Tùy chọn thông báo"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            Cài đặt
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            setUnreadOnly(false);
            setPage(1);
          }}
          className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
            !unreadOnly
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Tất cả thông báo
        </button>
        <button
          onClick={() => {
            setUnreadOnly(true);
            setPage(1);
          }}
          className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
            unreadOnly
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span>Chưa đọc</span>
          {unreadCount > 0 && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                unreadOnly ? 'bg-blue-800 text-white' : 'bg-rose-500 text-white'
              }`}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải thông báo..." className="py-20" />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Không có thông báo nào"
          description={
            unreadOnly
              ? 'Bạn đã đọc tất cả thông báo.'
              : 'Hộp thư của bạn hiện chưa có thông báo nào.'
          }
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => {
            const isUnread = !item.readAt;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition flex items-start justify-between gap-4 ${
                  isUnread
                    ? 'bg-blue-50/40 border-blue-200 shadow-2xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      isUnread
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4
                        className={`text-sm ${
                          isUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'
                        }`}
                      >
                        {item.title}
                      </h4>
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono pt-1">
                      <span>{new Date(item.createdAt).toLocaleString('vi-VN')}</span>
                      {item.bookingId && (
                        <Link
                          to={`/bookings/${item.bookingId}`}
                          className="font-sans font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          Xem chi tiết đơn <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isUnread && (
                    <button
                      onClick={() => handleMarkAsRead(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition"
                      title="Đánh dấu đã đọc"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </div>
      )}

      {/* Preferences Modal */}
      <Modal
        isOpen={isPrefModalOpen}
        onClose={() => setIsPrefModalOpen(false)}
        title="Tùy chọn nhận thông báo"
        description="Quản lý kênh nhận thông báo tự động khi trạng thái đặt bàn thay đổi."
      >
        <form onSubmit={handleSavePreferences} className="space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Thông báo In-App</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hiển thị thông báo trên biểu tượng chuông trên thanh điều hướng.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.inAppEnabled}
                onChange={(e) =>
                  setPreferences({ ...preferences, inAppEnabled: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-1"
              />
            </div>

            <div className="flex items-start justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Thông báo Email (Mailpit)</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Nhận email xác nhận, duyệt bàn, hủy và nhắc nhở giờ đến qua email.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.emailEnabled}
                onChange={(e) =>
                  setPreferences({ ...preferences, emailEnabled: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-1"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsPrefModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSavingPref}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
            >
              {isSavingPref ? <LoadingSpinner size="sm" /> : 'Lưu tùy chọn'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
