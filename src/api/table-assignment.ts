import { operationsApi } from './operations.ts';
import { eligibleTables } from '../utils/table-assignment.ts';

export async function getSlotReservations(slotId: string) {
  const first = await operationsApi.getReservations({ slotId, page: 1, limit: 100 });
  const reservations = [...first.data];
  // Never infer occupancy from only the filtered/current page of the reservation list.
  for (let page = 2; page <= first.meta.totalPages; page++) {
    reservations.push(...(await operationsApi.getReservations({ slotId, page, limit: 100 })).data);
  }
  return reservations;
}

export async function getTableChoices(slotId: string, partySize: number) {
  const [tables, areas, reservations] = await Promise.all([
    operationsApi.getTables(), operationsApi.getAreas(), getSlotReservations(slotId),
  ]);
  return eligibleTables(tables, areas, reservations, slotId, partySize);
}
