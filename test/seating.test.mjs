import test from 'node:test';
import assert from 'node:assert/strict';
import { compatibleSeating, seatingReady } from '../src/utils/seating.ts';
import { allocatedTables } from '../src/utils/table-assignment.ts';

const tables = [
  {id:'T01',areaId:'main',floor:1,capacity:2,available:true},
  {id:'T02',areaId:'main',floor:1,capacity:4,available:true},
  {id:'T03',areaId:'main',floor:2,capacity:6,available:true},
  {id:'T04',areaId:'garden',floor:1,capacity:4,available:true},
  {id:'P01',areaId:'private',floor:1,capacity:8,available:true},
  {id:'P02',areaId:'private',floor:2,capacity:12,available:true},
];
test('a party can combine tables on one floor in one area', () => {
  assert.equal(seatingReady(tables,['T01','T02'],6),true);
  assert.equal(seatingReady(tables,['T01'],6),false);
  assert.equal(seatingReady(tables,[],4),false);
  assert.equal(seatingReady(tables,['missing'],4),false);
  assert.equal(seatingReady(tables,['T01','T01'],4),false);
  assert.equal(seatingReady(tables,['T01','T02'],1),false);
});
test('cross-floor, cross-area and mixed private-room choices cannot submit', () => {
  for (const ids of [['T01','T03'],['T01','T04'],['P01','P02'],['P01','T01']]) assert.equal(seatingReady(tables,ids,6),false);
  assert.equal(compatibleSeating([]),false);
  assert.equal(seatingReady(tables,['P01'],8),true);
  assert.equal(seatingReady(tables,['P01'],9),false);
  assert.equal(seatingReady(tables,['P02'],12),true);
  assert.equal(seatingReady(tables.map(t => ({...t,available:false})),['P02'],12),false);
});
test('all tables in a confirmed or completed allocation remain occupied', () => {
  const slotId='2035-02-01-dinner';
  const rows=[{slotId,state:'COMPLETED',tableIds:['T01','T02']},{slotId,state:'CANCELLED',tableIds:['T03']},{slotId:'2035-02-01-lunch',state:'CONFIRMED',tableIds:['T04']}];
  assert.deepEqual([...allocatedTables(rows,slotId).keys()],['T01','T02']);
});
