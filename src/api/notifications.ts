import { apiClient } from './client.ts';
import type { NotificationItem, NotificationPreferences, PaginatedResponse } from '../types';
import { formatNotificationCopy } from '../utils/format.ts';

export const NOTIFICATIONS_CHANGED = 'notifications:changed';
const changed = () => window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));

function normalizeNotification(raw: any): NotificationItem {
  const type = raw.type || `BOOKING_${raw.state}`;
  return {
    id: raw.id || raw.eventId || raw.event_id,
    eventId: raw.eventId || raw.event_id,
    bookingId: raw.bookingId || raw.booking_id,
    customerId: raw.customerId || raw.customer_id,
    type,
    ...formatNotificationCopy(type, raw.title, raw.message),
    readAt: raw.readAt || raw.read_at || null,
    createdAt: raw.createdAt || raw.created_at,
    deliveryStatus: raw.deliveryStatus || raw.status || 'PENDING',
  };
}

export const notificationsApi = {
  async getMine(params?: { unreadOnly?: boolean; page?: number; limit?: number }): Promise<PaginatedResponse<NotificationItem>> {
    const { data: raw } = await apiClient.get('/notifications/mine', { params });
    const list = (Array.isArray(raw) ? raw : raw.data).map(normalizeNotification);
    return {
      data: list,
      meta: Array.isArray(raw) ? { page: 1, limit: list.length, total: list.length, totalPages: 1 } : raw.meta,
      // The server counts all unread rows, independently of the current page.
      unreadCount: raw.unreadCount ?? list.filter((item: NotificationItem) => !item.readAt).length,
    };
  },

  async getUnreadCount(): Promise<{ unreadCount: number }> {
    return (await apiClient.get<{ unreadCount: number }>('/notifications/unread-count')).data;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const result = normalizeNotification((await apiClient.post(`/notifications/${id}/read`)).data);
    changed();
    return result;
  },

  async markAllAsRead(): Promise<{ ok: boolean }> {
    const result = (await apiClient.post<{ ok: boolean }>('/notifications/read-all')).data;
    changed();
    return result;
  },

  async getPreferences(): Promise<NotificationPreferences> {
    return (await apiClient.get<NotificationPreferences>('/notifications/preferences')).data;
  },

  async updatePreferences(data: NotificationPreferences): Promise<NotificationPreferences> {
    return (await apiClient.patch<NotificationPreferences>('/notifications/preferences', data)).data;
  },
};
