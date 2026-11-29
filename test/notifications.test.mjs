import test from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError } from 'axios';

globalThis.localStorage = { getItem: () => null };
globalThis.window = new EventTarget();
const { apiClient } = await import('../src/api/client.ts');
const { notificationsApi } = await import('../src/api/notifications.ts');

test('notification pagination preserves the server-wide unread count', async () => {
  apiClient.defaults.adapter = async config => ({ config, status: 200, headers: {}, data: {
    data: [{ id: 'notice', eventId: 'event', bookingId: 'booking', type: 'BOOKING_CONFIRMED', title: 'Confirmed', message: 'Table assigned', deliveryStatus: 'SENT' }],
    meta: { page: 2, limit: 1, total: 42, totalPages: 42 }, unreadCount: 42,
  } });
  const result = await notificationsApi.getMine({ page: 2, limit: 1 });
  assert.equal(result.data.length, 1);
  assert.equal(result.unreadCount, 42);
  assert.equal(result.meta.total, 42);
});

test('failed read-all and preference writes never simulate success or persist locally', async () => {
  apiClient.defaults.adapter = async config => { throw new AxiosError('Service unavailable', 'ERR_BAD_RESPONSE', config, {}, {
    config, status: 503, statusText: 'Unavailable', headers: {}, data: { code: 'SERVICE_UNAVAILABLE', message: 'Unavailable' },
  }); };
  await assert.rejects(notificationsApi.markAllAsRead(), error => error.code === 'SERVICE_UNAVAILABLE');
  await assert.rejects(notificationsApi.updatePreferences({ emailEnabled: false, inAppEnabled: true }), error => error.code === 'SERVICE_UNAVAILABLE');
  await assert.rejects(notificationsApi.getPreferences(), error => error.code === 'SERVICE_UNAVAILABLE');
});
