export function generateIcsFile(booking: {
  bookingId: string;
  slotId: string;
  partySize: number;
  tableId?: string | null;
  restaurantName?: string;
  address?: string;
}): void {
  const [dateStr, slotType] = booking.slotId.split('-');
  const isDinner = slotType === 'dinner';

  // Format: YYYYMMDDTHHMMSS
  const cleanDate = dateStr.replace(/-/g, '');
  const startHour = isDinner ? '180000' : '113000';
  const endHour = isDinner ? '203000' : '133000';

  const dtStart = `${cleanDate}T${startHour}`;
  const dtEnd = `${cleanDate}T${endHour}`;
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const summary = `Bữa ăn tại ${booking.restaurantName || 'GourmetTable Restaurant'} (${
    isDinner ? 'Ca Tối' : 'Ca Trưa'
  })`;
  const description = `Đặt bàn cho ${booking.partySize} khách.\\nMã đơn: ${booking.bookingId}\\nBàn: ${
    booking.tableId || 'Đang cập nhật'
  }\\nĐịa chỉ: ${booking.address || 'Đà Nẵng'}`;
  const location = booking.address || 'GourmetTable Restaurant, Đà Nẵng';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GourmetTable//Restaurant Reservation//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.bookingId}@restaurant.local`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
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
  link.setAttribute('download', `dat-ban-${booking.bookingId.slice(0, 8)}.ics`);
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
  const [dateStr, slotType] = booking.slotId.split('-');
  const isDinner = slotType === 'dinner';

  const cleanDate = dateStr.replace(/-/g, '');
  const startHour = isDinner ? '180000' : '113000';
  const endHour = isDinner ? '203000' : '133000';

  const dates = `${cleanDate}T${startHour}/${cleanDate}T${endHour}`;
  const title = encodeURIComponent(
    `Bữa ăn tại ${booking.restaurantName || 'GourmetTable Restaurant'} (${
      isDinner ? 'Ca Tối' : 'Ca Trưa'
    })`
  );
  const details = encodeURIComponent(
    `Đặt bàn cho ${booking.partySize} khách. Mã đơn: ${booking.bookingId}. Bàn: ${
      booking.tableId || 'Đang cập nhật'
    }`
  );
  const location = encodeURIComponent(booking.address || 'GourmetTable Restaurant, Đà Nẵng');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
}

