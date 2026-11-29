import type { Table } from '../types';

export function isPrivate(table: Table) { return table.privateRoom || table.areaId === 'private'; }

export function compatibleSeating(tables: Table[]) {
  return tables.length > 0 && (tables.length === 1 || tables.every(t => !isPrivate(t)
    && t.areaId === tables[0].areaId && (t.floor ?? 1) === (tables[0].floor ?? 1)));
}

export function seatingCapacity(tables: Table[]) { return tables.reduce((sum, t) => sum + t.capacity, 0); }

export function seatingReady(tables: (Table & { available: boolean })[], ids: string[], partySize: number) {
  const selected = tables.filter(t => ids.includes(t.id));
  return selected.length === ids.length && ids.length <= partySize && selected.every(t => t.available)
    && compatibleSeating(selected) && seatingCapacity(selected) >= partySize;
}

export const diningSpaces = {
  garden: { name: 'Outdoors', photo: 'photo-1793089547217-f7f719310075', description: 'Garden seating among the greenery, on floor 1.' },
  main: { name: 'Indoors', photo: 'photo-1517248135467-4c7edcad34c4', description: 'A warm dining room with window tables, across both floors.' },
  private: { name: 'Private rooms', photo: 'photo-1414235077428-338989a2e8c0', description: 'Olive seats 8 on floor 1. Jasmine and Orchid each seat 12 on floor 2.' },
};
