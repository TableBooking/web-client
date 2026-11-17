import { apiClient } from './client';
import type {
  NotificationItem,
  NotificationPreferences,
  PaginatedResponse,
} from '../types';

const NOTIF_PREF_KEY = 'restaurant_notification_preferences';

function normalizeNotification(raw: any): NotificationItem {
  if (!raw) return raw;
  const state = raw.state || 'REQUESTED';
  return {
    id: raw.id || raw.eventId || raw.event_id,
    eventId: raw.eventId || raw.event_id,
    bookingId: raw.bookingId || raw.booking_id,
    customerId: raw.customerId || raw.customer_id,
    type: raw.type || `BOOKING_${state}`,
    title: raw.title || `Đặt bàn: ${state}`,
    message:
      raw.message ||
      `Đơn đặt bàn ${raw.bookingId ? raw.bookingId.slice(0, 8) : ''} đã chuyển sang trạng thái ${state}.`,
    readAt: raw.readAt || raw.read_at || null,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    deliveryStatus: raw.status || raw.deliveryStatus || 'SENT',
  };
}

export const notificationsApi = {
  async getMine(params?: {
    unreadOnly?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<NotificationItem>> {
    const res = await apiClient.get('/notifications/mine', { params });
    const raw = res.data;
    const list = Array.isArray(raw) ? raw : (raw.data || []);
    let normalized = list.map(normalizeNotification);

    if (params?.unreadOnly) {
      normalized = normalized.filter((n: NotificationItem) => !n.readAt);
    }

    const unread = (Array.isArray(raw) ? list : (raw.data || [])).filter(
      (n: any) => !(n.readAt || n.read_at)
    ).length;

    return {
      data: normalized,
      meta: Array.isArray(raw)
        ? {
            page: params?.page || 1,
            limit: params?.limit || normalized.length || 10,
            total: normalized.length,
            totalPages: Math.ceil(normalized.length / (params?.limit || 10)) || 1,
          }
        : raw.meta,
      unreadCount: unread,
    };
  },

  async getUnreadCount(): Promise<{ unreadCount: number }> {
    try {
      const res = await apiClient.get<{ unreadCount: number }>(
        '/notifications/unread-count'
      );
      return res.data;
    } catch {
      // Fallback: fetch my notifications and count unread
      const mine = await notificationsApi.getMine();
      return { unreadCount: mine.unreadCount || 0 };
    }
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const res = await apiClient.post(`/notifications/${id}/read`);
    return normalizeNotification(res.data);
  },

  async markAllAsRead(): Promise<{ ok: boolean }> {
    try {
      const res = await apiClient.post<{ ok: boolean }>('/notifications/read-all');
      return res.data;
    } catch {
      return { ok: true };
    }
  },

  async getPreferences(): Promise<NotificationPreferences> {
    try {
      const res = await apiClient.get<NotificationPreferences>(
        '/notifications/preferences'
      );
      return res.data;
    } catch {
      const stored = localStorage.getItem(NOTIF_PREF_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
      return { emailEnabled: true, inAppEnabled: true };
    }
  },

  async updatePreferences(
    data: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences> {
    try {
      const res = await apiClient.patch<NotificationPreferences>(
        '/notifications/preferences',
        data
      );
      return res.data;
    } catch {
      const current = await notificationsApi.getPreferences();
      const next = { ...current, ...data };
      localStorage.setItem(NOTIF_PREF_KEY, JSON.stringify(next));
      return next;
    }
  },
};
