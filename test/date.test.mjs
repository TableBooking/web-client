import test from 'node:test';
import assert from 'node:assert/strict';
import { restaurantDate } from '../src/utils/date.ts';

test('dining date rolls over at midnight in Vietnam instead of UTC', () => {
  assert.equal(restaurantDate(0, new Date('2026-12-11T16:59:59Z')), '2026-12-11');
  assert.equal(restaurantDate(0, new Date('2026-12-11T17:00:00Z')), '2026-12-12');
  assert.equal(restaurantDate(0, new Date('2026-12-12T01:00:00Z')), '2026-12-12');
});

test('tomorrow and date shortcuts follow the restaurant calendar across year and leap-day boundaries', () => {
  assert.equal(restaurantDate(1, new Date('2026-12-30T18:00:00Z')), '2027-01-01');
  assert.equal(restaurantDate(1, new Date('2028-02-27T18:00:00Z')), '2028-02-29');
  assert.equal(restaurantDate(2, new Date('2028-02-27T18:00:00Z')), '2028-03-01');
});
