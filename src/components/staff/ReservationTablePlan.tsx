import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Users } from 'lucide-react';
import { getSlotReservations } from '../../api/table-assignment.ts';
import { allocatedTables } from '../../utils/table-assignment.ts';
import { formatGuests, formatSeats } from '../../utils/format.ts';
import type { Area, Reservation, Table } from '../../types';
import { LoadError } from '../ui/LoadError';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { STATE_CONFIG } from '../ui/StateBadge';
import { RestaurantFloorPlan } from '../restaurant/RestaurantFloorPlan';

export interface DiningCatalog { tables: Table[]; areas: Area[]; error?: boolean }

export function ReservationTablePlan({ slotId, refreshKey, catalog, onRetryCatalog }: {
  slotId: string; refreshKey: number; catalog: DiningCatalog | null; onRetryCatalog: () => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const [floor, setFloor] = useState(1);
  const key = `${slotId}:${refreshKey}:${attempt}`;
  const [result, setResult] = useState<{ key: string; rows: Reservation[]; error?: boolean } | null>(null);
  useEffect(() => {
    let live = true;
    getSlotReservations(slotId).then(rows => { if (live) setResult({ key, rows }); })
      .catch(() => { if (live) setResult({ key, rows: [], error: true }); });
    return () => { live = false; };
  }, [slotId, key]);

  const loading = !catalog || result?.key !== key;
  const occupancy = allocatedTables(result?.key === key ? result.rows : [], slotId);
  const areas = new Map(catalog?.areas.map(area => [area.id, area]));
  const title = `Table plan (${slotId.endsWith('-dinner') ? 'Dinner' : 'Lunch'}, ${slotId.slice(0, 10)})`;
  return <section aria-label={title} className="app-panel space-y-6 p-6 sm:p-8">
    <div><h3 className="app-section-title text-ink-900">{title}</h3>
      <p className="app-meta mt-2 max-w-prose text-ink-600">All seating for this dining time, independent of list filters. Completed reservations keep their table for the full dining time.</p></div>
    {catalog?.error || (!loading && result?.error) ? <LoadError message="We couldn’t load the table plan. Availability is unknown until you try again." onRetry={() => { if (catalog?.error) onRetryCatalog(); setAttempt(value => value + 1); }} />
      : loading ? <LoadingSpinner label="Loading table availability…" className="py-8" />
      : !catalog.tables.length ? <p className="text-sm text-ink-600">No tables or rooms have been configured.</p>
      : <><RestaurantFloorPlan floor={floor} onFloorChange={setFloor} tables={catalog.tables.map(t => ({ ...t, available: t.active && !!areas.get(t.areaId)?.active && !occupancy.has(t.id) }))} /><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{catalog.tables.map(table => {
        const reservation = occupancy.get(table.id);
        const inactive = !table.active || !areas.get(table.areaId)?.active;
        const state = reservation ? STATE_CONFIG[reservation.state] : null;
        const style = inactive ? 'border-ink-300 bg-ink-50 text-ink-600' : state ? `${state.bg} ${state.text} border-ink-200` : 'border-emerald-300 bg-emerald-50 text-emerald-950';
        return <div key={table.id} data-table-id={table.id} className={`flex flex-col justify-between rounded-2xl border p-4 ${style}`}>
          <div><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="app-label font-semibold">{table.id}</span>
            <span className="app-status rounded-full border border-current/20 px-2 py-1">{inactive ? 'Inactive' : state?.label || 'Available'}</span></div>
            <p className="app-meta flex items-center gap-1"><Users className="h-4 w-4 shrink-0" aria-hidden="true" />{formatSeats(table.capacity)}</p>
            <p className="app-meta mt-1">{areas.get(table.areaId)?.name || table.areaId}</p></div>
          <div className="app-meta mt-3 border-t border-current/15 pt-3">
            {reservation ? <><Link to={`/staff/reservations/${reservation.bookingId}`} className="font-semibold underline underline-offset-4">Reservation {reservation.bookingId.slice(0, 8)}</Link><p className="mt-1">{formatGuests(reservation.partySize)}</p></>
              : inactive ? 'Unavailable for assignment.' : <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />Ready to assign</span>}
          </div>
        </div>;
      })}</div></>}
  </section>;
}
