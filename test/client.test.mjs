import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import axios, { AxiosError } from 'axios';

const values = new Map();
globalThis.localStorage = {
  getItem: key => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: key => values.delete(key),
};
globalThis.window = new EventTarget();
let refreshes = 0;
let refreshFails = false;
let alwaysUnauthorized = false;
const session = { accessToken: 'fresh-access-token', tokenType: 'Bearer', expiresIn: 900,
  user: { id: 'test-user', email: 'unit@example.test', fullName: 'Unit Test', role: 'CUSTOMER', active: true } };

function denied(config, code = 'UNAUTHORIZED') {
  return Promise.reject(new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, {}, {
    config, status: 401, statusText: 'Unauthorized', headers: {}, data: { code, message: 'Session expired' },
  }));
}
// Both Axios instances inherit this transport before the module is loaded.
axios.defaults.adapter = async config => {
  if (config.url === '/auth/refresh') {
    refreshes++;
    assert.equal(config.withCredentials, true);
    await new Promise(resolve => setTimeout(resolve, 10));
    if (refreshFails) return denied(config, 'REFRESH_REVOKED');
    return { config, status: 200, headers: {}, data: session };
  }
  if (config.url === '/auth/login' || alwaysUnauthorized || config.headers.Authorization !== `Bearer ${session.accessToken}`) return denied(config);
  return { config, status: 200, headers: {}, data: { ok: true } };
};
const { apiClient, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } = await import('../src/api/client.ts');

beforeEach(() => {
  values.clear(); refreshes = 0; refreshFails = false; alwaysUnauthorized = false;
  localStorage.setItem(TOKEN_STORAGE_KEY, 'expired-token');
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
});

test('concurrent expired requests consume one rotating refresh cookie and update session state', async () => {
  const events = [];
  const listener = event => events.push(event.detail);
  window.addEventListener('auth:session', listener);
  try {
    const results = await Promise.all(['/users/me', '/bookings/mine', '/operations/tables'].map(path => apiClient.get(path)));
    assert.ok(results.every(result => result.data.ok));
    assert.equal(refreshes, 1);
    assert.equal(localStorage.getItem(TOKEN_STORAGE_KEY), session.accessToken);
    assert.deepEqual(events, [session]);
  } finally { window.removeEventListener('auth:session', listener); }
});

test('a revoked refresh clears the session and rejects every waiting request consistently', async () => {
  refreshFails = true;
  const results = await Promise.allSettled([apiClient.get('/users/me'), apiClient.get('/bookings/mine')]);
  assert.equal(refreshes, 1);
  assert.ok(results.every(result => result.status === 'rejected' && result.reason.code === 'REFRESH_REVOKED'));
  assert.equal(localStorage.getItem(TOKEN_STORAGE_KEY), null);
  assert.equal(localStorage.getItem(USER_STORAGE_KEY), null);
});

test('a retried 401 never starts a second refresh loop', async () => {
  alwaysUnauthorized = true;
  await assert.rejects(apiClient.get('/users/me'), error => error.code === 'UNAUTHORIZED');
  assert.equal(refreshes, 1);
});

test('invalid login is returned to the form without refreshing another session', async () => {
  await assert.rejects(apiClient.post('/auth/login', {}), error => error.code === 'UNAUTHORIZED' && error.message === 'Session expired');
  assert.equal(refreshes, 0);
});
