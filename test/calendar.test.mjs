import test from 'node:test';
import assert from 'node:assert/strict';
import { getGoogleCalendarUrl } from '../src/utils/calendar.ts';

for (const [code, times] of [['lunch', '113000/20300125T130000'], ['dinner', '180000/20300125T193000']]) {
  test(`calendar preserves the complete booking date, ${code} slot and restaurant timezone`, () => {
    const url = new URL(getGoogleCalendarUrl({ bookingId: 'unit-booking', slotId: `2030-01-25-${code}`, partySize: 4 }));
    assert.equal(url.searchParams.get('dates'), `20300125T${times}`);
    assert.equal(url.searchParams.get('ctz'), 'Asia/Ho_Chi_Minh');
  });
}
