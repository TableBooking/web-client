import test from 'node:test';
import assert from 'node:assert/strict';
import { formatGuests, formatTables, formatSeats, formatCatalogLabel, formatNotificationCopy } from '../src/utils/format.ts';

test('English counts agree with singular and plural values', () => {
  assert.equal(formatGuests(1), '1 guest');
  assert.equal(formatGuests(4), '4 guests');
  assert.equal(formatTables(1), '1 table');
  assert.equal(formatTables(0), '0 tables');
  assert.equal(formatSeats(1), '1 seat');
});

test('known catalog labels are localised while custom names stay unchanged', () => {
  assert.equal(formatCatalogLabel('Nhà hàng Demo'), 'Demo Restaurant');
  assert.equal(formatCatalogLabel('Sân vườn'), 'Garden');
  assert.equal(formatCatalogLabel('Sảnh chính'), 'Main dining room');
  assert.equal(formatCatalogLabel('Bàn 4'), 'Table 4');
  assert.equal(formatCatalogLabel('Chez Mai'), 'Chez Mai');
});

test('legacy notifications are localised without changing IDs or guest-provided reasons', () => {
  const result = formatNotificationCopy('BOOKING_CANCELLED', 'Đặt bàn: CANCELLED', 'Đặt bàn booking-123; ca 2026-12-01-dinner; số khách 2; bàn T02; lý do Việc gia đình');
  assert.equal(result.title, 'Reservation cancelled');
  assert.equal(result.message, 'Reservation booking-123; dining time: 2026-12-01-dinner; party size: 2; table: T02; reason: Việc gia đình');
  assert.deepEqual(formatNotificationCopy('CUSTOM', 'A note from the restaurant', 'Your table is ready.'), { title: 'A note from the restaurant', message: 'Your table is ready.' });
});
