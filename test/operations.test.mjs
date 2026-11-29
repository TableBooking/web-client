import test from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError } from 'axios';
globalThis.localStorage = { getItem: () => null };
globalThis.window = new EventTarget();
const { apiClient } = await import('../src/api/client.ts');
const { operationsApi } = await import('../src/api/operations.ts');
const { getSlotReservations, getTableChoices } = await import('../src/api/table-assignment.ts');
const slotId = '2035-02-01-dinner';
const raw = { bookingId: 'booking', customerId: 'owner', slotId, partySize: 10, state: 'COMPLETED', tableId: 'P01', version: 5,
  email: 'guest@example.test', contactPhone: '0912345678', note: 'Peanut allergy' };

test('operator reads preserve contact details and guest requests for list and detail', async () => {
  apiClient.defaults.adapter = async config => ({ config, status: 200, headers: {}, data: config.url.endsWith('/booking') ? raw : { data: [raw], meta: { page: 1, totalPages: 1 } } });
  for (const result of [await operationsApi.getReservation('booking'), (await operationsApi.getReservations()).data[0]]) {
    assert.equal(result.email,raw.email); assert.equal(result.contactPhone,raw.contactPhone); assert.equal(result.note,raw.note);
  }
});

test('slot occupancy fetches every page without list state/page filters', async () => {
  const calls = [];
  apiClient.defaults.adapter = async config => {
    calls.push(config);
    return { config, status: 200, headers: {}, data: { data: config.params.page === 1 ? [] : [raw], meta: { page: config.params.page, totalPages: 2 } } };
  };
  const rows = await getSlotReservations(slotId);
  assert.equal(rows.length,1); assert.equal(rows[0].tableId,'P01');
  assert.deepEqual(calls.map(c=>c.params),[{slotId,page:1,limit:100},{slotId,page:2,limit:100}]);
});

test('a failed occupancy page rejects the availability snapshot instead of offering an occupied room', async () => {
  apiClient.defaults.adapter = async config => {
    if (config.url.endsWith('/tables')) return { config, status:200, headers:{}, data:[{id:'P01',areaId:'private',capacity:10,active:true}] };
    if (config.url.endsWith('/areas')) return { config, status:200, headers:{}, data:[{id:'private',name:'Private dining',active:true}] };
    if (config.params.page === 2) throw new AxiosError('Unavailable','ERR_BAD_RESPONSE',config,{}, {config,status:503,statusText:'Unavailable',headers:{},data:{code:'SERVICE_UNAVAILABLE',message:'Unavailable'}});
    return {config,status:200,headers:{},data:{data:[],meta:{page:1,totalPages:2}}};
  };
  await assert.rejects(getTableChoices(slotId,10),error=>error.code==='SERVICE_UNAVAILABLE');
});
