import React, { useState, useEffect, useCallback } from 'react';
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
  Loader2,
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
  const [loadError, setLoadError] = useState<string | null>(null);

  // Preferences Modal
  const [isPrefModalOpen, setIsPrefModalOpen] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailEnabled: true,
    inAppEnabled: true,
  });
  const [isSavingPref, setIsSavingPref] = useState(false);

  const fetchNotifications = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const res = await notificationsApi.getMine({
        unreadOnly,
        page,
        limit: 10,
      });
      setNotifications(res.data);
      setLoadError(null);
      setMeta(res.meta);
      if (res.unreadCount !== undefined) {
        setUnreadCount(res.unreadCount);
      }
    } catch (error: any) {
      setLoadError(error.message || "We couldn’t load your notifications. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [unreadOnly, page]);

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
    const interval = setInterval(() => fetchNotifications(false), 15000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      await fetchNotifications(false);
      toast.success("Marked as read.");
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update the notification. Please try again.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      await fetchNotifications(false);
      toast.success("All notifications marked as read.");
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update the notification. Please try again.");
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPref(true);
    try {
      const updated = await notificationsApi.updatePreferences(preferences);
      setPreferences(updated);
      toast.success("Notification preferences saved.");
      setIsPrefModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update your preferences. Please try again.");
    } finally {
      setIsSavingPref(false);
    }
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Notifications
          </h1>
          <p className="text-ink-600 mt-3">
            Keep up with the latest changes to your reservations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="site-button site-button-secondary"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" />
              Mark all as read ({unreadCount})
            </button>
          )}

          <Link
            to="/notifications/preferences"
            className="site-button site-button-secondary"
            title="Notification preferences"
          >
            <Settings className="w-4 h-4 text-ink-500" />
            Preferences
          </Link>
        </div>
      </div>

      {loadError && <div role="alert" className="p-5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800">
        {loadError} <button onClick={() => fetchNotifications()} className="site-text-link ml-2">Try again</button>
      </div>}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-3" aria-label="Filter notifications">
        <button
          type="button"
          aria-pressed={!unreadOnly}
          onClick={() => {
            setUnreadOnly(false);
            setPage(1);
          }}
          className={`site-button site-button-compact ${
            !unreadOnly
              ? 'site-button-primary'
              : 'site-button-secondary'
          }`}
        >
          All notifications
        </button>
        <button
          type="button"
          aria-pressed={unreadOnly}
          onClick={() => {
            setUnreadOnly(true);
            setPage(1);
          }}
          className={`site-button site-button-compact ${
            unreadOnly
              ? 'site-button-primary'
              : 'site-button-secondary'
          }`}
        >
          <span>Unread</span>
          {unreadCount > 0 && (
            <span
              className={`app-status px-2 py-0.5 rounded-full ${
                unreadOnly ? 'bg-brand-800 text-white' : 'bg-rose-500 text-white'
              }`}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading notifications…" className="py-20" />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description={
            unreadOnly
              ? "You’re all caught up."
              : "New reservation updates will appear here."
          }
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => {
            const isUnread = !item.readAt;

            return (
              <div
                key={item.id}
                className={`app-panel p-5 sm:p-6 flex items-start justify-between gap-4 ${
                  isUnread
                    ? 'border-brand-200'
                    : 'border-ink-200'
                }`}
              >
                <div className="min-w-0 flex items-start gap-4">
                  <div
                    className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center shrink-0 mt-0.5 ${
                      isUnread
                        ? 'bg-brand-50 text-brand-700'
                        : 'bg-ink-100 text-ink-500'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        className={`app-section-title ${
                          isUnread ? 'text-ink-900' : 'text-ink-700'
                        }`}
                      >
                        {item.title}
                      </h2>
                      {isUnread && (
                        <span className="app-status rounded-full bg-brand-50 px-2 py-1 text-brand-700">Unread</span>
                      )}
                    </div>

                    <p className="text-ink-600 leading-relaxed break-words">{item.message}</p>

                    <div className="app-meta flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-600 pt-1">
                      <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('en-GB')}</time>
                      {item.bookingId && (
                        <Link
                          to={`/bookings/${item.bookingId}`}
                          className="site-text-link"
                        >
                          View reservation <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isUnread && (
                    <button
                      onClick={() => handleMarkAsRead(item.id)}
                      className="app-icon-button text-ink-600 hover:text-emerald-700 hover:bg-emerald-50"
                      aria-label="Mark as read"
                      title="Mark as read"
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
        title="Notification preferences"
        description="Choose where you receive reservation updates."
      >
        <form onSubmit={handleSavePreferences} className="space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-ink-100 pb-5">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <p className="app-label font-semibold text-ink-900">In-app notifications</p>
                  <p className="app-meta text-ink-600 mt-2">
                    Show updates in the navigation bell and notification list.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="In-app notifications"
                checked={preferences.inAppEnabled}
                onChange={(e) =>
                  setPreferences({ ...preferences, inAppEnabled: e.target.checked })
                }
                className="app-checkbox mt-1 shrink-0"
              />
            </div>

            <div className="flex items-start justify-between gap-4 pb-2">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <p className="app-label font-semibold text-ink-900">Email notifications</p>
                  <p className="app-meta text-ink-600 mt-2">
                    Receive emails when your reservation is requested, confirmed, cancelled, or declined.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Email notifications"
                checked={preferences.emailEnabled}
                onChange={(e) =>
                  setPreferences({ ...preferences, emailEnabled: e.target.checked })
                }
                className="app-checkbox mt-1 shrink-0"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsPrefModalOpen(false)}
              className="site-button site-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingPref}
              className="site-button site-button-primary"
            >
              {isSavingPref ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Saving…</> : "Save preferences"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
