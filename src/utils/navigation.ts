import type { Role } from '../types';

export const managerNavigation = [
  { to: '/manager/dashboard', label: 'Dashboard' },
  { to: '/staff/reservations', label: 'Reservations' },
  { to: '/manager/tables', label: 'Tables & rooms' },
  { to: '/manager/areas', label: 'Dining areas' },
  { to: '/manager/slots', label: 'Dining times' },
  { to: '/manager/staff', label: 'Staff' },
  { to: '/manager/statistics', label: 'Statistics' },
];

export function defaultRoute(role: Role | null): string {
  return role === 'MANAGER' ? '/manager/dashboard' : role === 'STAFF' ? '/staff/reservations' : '/bookings';
}

export function isWorkspaceRoute(role: Role | null, pathname: string): boolean {
  return (role === 'STAFF' || role === 'MANAGER') && (pathname.startsWith('/manager/') || pathname.startsWith('/staff/') || pathname.startsWith('/notifications') || pathname === '/account' || pathname === '/profile');
}

export function returnPath(state: unknown): string | null {
  const from = (state as { from?: { pathname?: string; search?: string } } | null)?.from;
  if (!from?.pathname?.startsWith('/') || from.pathname.startsWith('//')) return null;
  return from.pathname + (from.search?.startsWith('?') ? from.search : '');
}

export function reservationsPath(slotId: string): string {
  const slot = slotId.endsWith('-dinner') ? 'dinner' : 'lunch';
  return `/staff/reservations?${new URLSearchParams({ date: slotId.slice(0, 10), slot })}`;
}
