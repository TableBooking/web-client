import { formatGuests } from './format.ts';
export function generateIcsFile(booking: {
  bookingId: string;
  slotId: string;
  partySize: number;
  tableId?: string | null;
  restaurantName?: string;
  address?: string;
}): void {
  const dateStr = booking.slotId.slice(0, 10);
  const isDinner = booking.slotId.endsWith('-dinner');

  // Format: YYYYMMDDTHHMMSS
  const cleanDate = dateStr.replace(/-/g, '');
  const startHour = isDinner ? '180000' : '113000';
  const endHour = isDinner ? '193000' : '130000';

  const dtStart = `${cleanDate}T${startHour}`;
  const dtEnd = `${cleanDate}T${endHour}`;
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const summary = `Dining at ${booking.restaurantName || 'GourmetTable Restaurant'} (${
    isDinner ? "Dinner" : "Lunch"
  })`;
  const description = `Reservation for ${formatGuests(booking.partySize)}.\\nReservation: ${booking.bookingId}\\nTable: ${
    booking.tableId || "Not assigned yet"
  }\\nAddress: ${booking.address || 'Location not provided'}`;
  const location = booking.address || '';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GourmetTable//Restaurant Reservation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.bookingId}@restaurant.local`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${dtStart}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `reservation-${booking.bookingId.slice(0, 8)}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getGoogleCalendarUrl(booking: {
  bookingId: string;
  slotId: string;
  partySize: number;
  tableId?: string | null;
  restaurantName?: string;
  address?: string;
}): string {
  const dateStr = booking.slotId.slice(0, 10);
  const isDinner = booking.slotId.endsWith('-dinner');

  const cleanDate = dateStr.replace(/-/g, '');
  const startHour = isDinner ? '180000' : '113000';
  const endHour = isDinner ? '193000' : '130000';

  const dates = `${cleanDate}T${startHour}/${cleanDate}T${endHour}`;
  const title = encodeURIComponent(
    `Dining at ${booking.restaurantName || 'GourmetTable Restaurant'} (${
      isDinner ? "Dinner" : "Lunch"
    })`
  );
  const details = encodeURIComponent(
    `Reservation for ${formatGuests(booking.partySize)}. Reservation: ${booking.bookingId}. Table: ${
      booking.tableId || "Not assigned yet"
    }`
  );
  const location = encodeURIComponent(booking.address || '');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Asia%2FHo_Chi_Minh&text=${title}&dates=${dates}&details=${details}&location=${location}`;
}

