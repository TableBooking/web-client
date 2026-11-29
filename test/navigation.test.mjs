import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultRoute, returnPath, reservationsPath } from '../src/utils/navigation.ts';

test('role defaults lead to the appropriate task instead of the public homepage', () => {
  assert.equal(defaultRoute('MANAGER'), '/manager/dashboard');
  assert.equal(defaultRoute('STAFF'), '/staff/reservations');
  assert.equal(defaultRoute('CUSTOMER'), '/bookings');
});

test('authentication preserves internal booking parameters and rejects external redirects', () => {
  assert.equal(returnPath({ from: { pathname: '/bookings/new', search: '?partySize=10&slotCode=dinner' } }), '/bookings/new?partySize=10&slotCode=dinner');
  assert.equal(returnPath({ from: { pathname: '//outside.example' } }), null);
  assert.equal(returnPath(null), null);
  assert.equal(reservationsPath('2035-02-01-dinner'), '/staff/reservations?date=2035-02-01&slot=dinner');
});
