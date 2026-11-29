import type { Area, Reservation, Table } from '../types';

export interface TableChoice extends Table { areaName: string }

/** A completed reservation still owns its table for that dining time. */
export function allocatedTables(reservations: Reservation[], slotId: string): Map<string, Reservation> {
  return new Map(reservations.filter(row => row.slotId === slotId && ['CONFIRMED', 'CHECKED_IN', 'SEATED', 'COMPLETED'].includes(row.state))
    .flatMap(row => (row.tableIds?.length ? row.tableIds : row.tableId ? [row.tableId] : []).map(id => [id, row] as const)));
}

/** Advisory choices; Operations still validates capacity and allocation atomically on confirmation. */
export function eligibleTables(tables: Table[], areas: Area[], reservations: Reservation[], slotId: string, partySize: number): TableChoice[] {
  const openAreas = new Map(areas.filter(area => area.active).map(area => [area.id, area.name]));
  // Completed reservations keep their allocation for the entire dining time.
  const occupied = allocatedTables(reservations, slotId);
  return tables.filter(table => table.active && openAreas.has(table.areaId) && table.capacity >= partySize && !occupied.has(table.id))
    .map(table => ({ ...table, areaName: openAreas.get(table.areaId)! }))
    .sort((a, b) => a.capacity - b.capacity || a.id.localeCompare(b.id));
}
