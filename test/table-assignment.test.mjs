import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibleTables } from '../src/utils/table-assignment.ts';

const areas = [{ id: 'main', name: 'Main', active: true }, { id: 'private', name: 'Private dining', active: true }, { id: 'closed', name: 'Closed', active: false }];
const table = (id, capacity, areaId = 'private', active = true) => ({ id, capacity, areaId, active });
const slotId = '2035-02-01-dinner';

test('ten-person requests only offer active, sufficiently large seating in active areas', () => {
  const choices = eligibleTables([table('T03', 6, 'main'), table('P02', 12), table('P01', 10), table('C01', 12, 'closed'), table('P03', 12, 'private', false)], areas, [], slotId, 10);
  assert.deepEqual(choices.map(t => t.id), ['P01', 'P02']);
  assert.equal(eligibleTables([table('P01', 10), table('P02', 12)], areas, [], slotId, 12)[0].id, 'P02');
});

test('occupancy includes completed bookings, ignores released states and other dining times', () => {
  const reservations = [
    { tableId: 'P01', slotId, state: 'COMPLETED' },
    { tableId: 'P02', slotId, state: 'CONFIRMED' },
    { tableId: 'P03', slotId, state: 'CANCELLED' },
    { tableId: 'P04', slotId: '2035-02-01-lunch', state: 'SEATED' },
  ];
  assert.deepEqual(eligibleTables(['P01', 'P02', 'P03', 'P04'].map(id => table(id, 12)), areas, reservations, slotId, 10).map(t => t.id), ['P03', 'P04']);
  assert.equal(eligibleTables([table('T01', 2, 'main')], areas, [], slotId, 10).length, 0);
});
