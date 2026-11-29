export const formatGuests = (count: number): string => `${count} ${count === 1 ? 'guest' : 'guests'}`;
export const formatTables = (count: number): string => `${count} ${count === 1 ? 'table' : 'tables'}`;
export const formatSeats = (count: number): string => `${count} ${count === 1 ? 'seat' : 'seats'}`;

export function reservationActionLabel(action: string | null | undefined): string {
  const actions: Record<string, string> = {
    confirm: 'Confirm reservation', reject: 'Decline reservation', 'check-in': 'Check in guests',
    seat: 'Seat guests', complete: 'Complete reservation', cancel: 'Cancel reservation', 'no-show': 'Mark as no-show',
  };
  return actions[action || ''] || 'Update reservation';
}

/** Translate known seed labels for display; preserve custom names and stored data. */
export function formatCatalogLabel(value: string | null | undefined): string {
  if (!value) return '';
  const key = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\u0111/g, 'd').trim();
  const known: Record<string, string> = {
    'nha hang demo': 'Demo Restaurant',
    'sanh chinh': 'Main dining room',
    'san vuon': 'Garden',
    'trong nha': 'Indoor dining',
    'ngoai troi': 'Outdoor dining',
    'phong vip': 'Private dining',
    'da nang': 'Da Nang',
  };
  if (known[key]) return known[key];
  const table = /^ban (\d+)$/.exec(key);
  return table ? `Table ${table[1]}` : value;
}

const notificationTitles: Record<string, string> = {
  REQUESTED: 'Reservation request received',
  CONFIRMED: 'Reservation confirmed',
  REJECTED: 'Reservation declined',
  CANCELLED: 'Reservation cancelled',
  CHECKED_IN: 'Guests checked in',
  SEATED: 'Guests seated',
  COMPLETED: 'Visit completed',
  NO_SHOW: 'Reservation marked as no-show',
};

/** Localise the service's existing generated messages without rewriting notification history. */
export function formatNotificationCopy(type: string, title?: string, message?: string) {
  const state = type.replace(/^BOOKING_/, '');
  const legacyTitle = /^\u0110\u1eb7t b\u00e0n:/.test(title || '');
  const legacyMessage = /^\u0110\u1eb7t b\u00e0n /.test(message || '');
  return {
    title: !title || legacyTitle ? notificationTitles[state] || 'Reservation update' : title,
    message: legacyMessage ? message!
      .replace(/^\u0110\u1eb7t b\u00e0n /, 'Reservation ')
      .replace(/; ca /g, '; dining time: ')
      .replace(/; s\u1ed1 kh\u00e1ch /g, '; party size: ')
      .replace(/; b\u00e0n /g, '; table: ')
      .replace(/; l\u00fd do /g, '; reason: ') : message || '',
  };
}
