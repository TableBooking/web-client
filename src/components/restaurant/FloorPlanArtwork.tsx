import { useId, useMemo } from 'react';
import type { PlanTable } from '../../types';
import { getFloorArtwork, scopeArtworkIds } from './floor-artwork';

export function FloorPlanArtwork({ floor, tables, selectedIds, reason, disabled, onSelect }: {
  floor: number;
  tables: PlanTable[];
  selectedIds: string[];
  reason: (table: PlanTable) => string | null;
  disabled: boolean;
  onSelect?: (id: string) => void;
}) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const artwork = getFloorArtwork(floor);
  const background = useMemo(() => ({ __html: scopeArtworkIds(artwork.background, `${instance}-${floor}`) }), [artwork, instance, floor]);
  const states = artwork.seats.map(seat => {
    const table = tables.find(table => table.id === seat.id && (table.floor ?? 1) === floor);
    const unavailable = !table?.available;
    const picked = !unavailable && selectedIds.includes(seat.id);
    const blocked = table ? reason(table) : 'Not configured';
    const locked = disabled || !onSelect || unavailable || Boolean(blocked);
    const label = `${seat.id} · ${table?.name || 'Table'} · ${table?.capacity ?? 'Unknown'} seats · Floor ${floor} · ${picked ? 'Selected' : blocked || 'Available'}`;
    return { seat, table, unavailable, picked, blocked, locked, label };
  });
  return <>
    <svg viewBox="0 0 1200 840" className="restaurant-artwork" role="img"
      aria-label={`Floor ${floor}: ${floor === 1 ? 'garden terrace, main dining room, Olive private room, kitchen, bar, reception and entrance' : 'Jasmine and Orchid private rooms, corridor and upstairs dining room'}. Restrooms and stairs on the right. Follow the marked evacuation route to the emergency exit.`}>
      <g dangerouslySetInnerHTML={background} />
      {states.map(({ seat, table, unavailable, picked, blocked }) => <g key={seat.id}
        className={`floor-art-seat ${picked ? 'is-selected' : ''} ${unavailable ? 'is-unavailable' : ''} ${!unavailable && blocked ? 'is-muted' : ''}`}>
        <g className="seat-geometry" dangerouslySetInnerHTML={{ __html: seat.markup }} />
        {picked && <polyline points={`${seat.x-5},${seat.y-14} ${seat.x-1.5},${seat.y-10.5} ${seat.x+5.5},${seat.y-18.5}`} className="seat-check" />}
        <text x={seat.x} y={seat.y + (picked ? 4 : -1)} fontSize={seat.labelSize} className="seat-label">{seat.id}</text>
        <text x={seat.x} y={seat.y + (picked ? 17 : 12)} fontSize={seat.capacitySize} className="seat-capacity">{table ? `${table.capacity} seats` : 'Unavailable'}</text>
      </g>)}
    </svg>
    {states.map(({ seat, picked, unavailable, blocked, locked, label }) => <button key={seat.id}
      type="button" className={`plan-table ${picked ? 'is-selected' : ''} ${unavailable ? 'is-unavailable' : ''} ${blocked ? 'is-blocked' : ''}`}
      data-table-id={seat.id} data-floor={floor} title={label} aria-label={label} aria-pressed={picked} disabled={locked}
      onClick={() => onSelect?.(seat.id)} style={{
        left: `${seat.x / 12}%`, top: `${seat.y / 8.4}%`,
        width: `${Math.max(seat.width + 36, 90) / 12}%`, height: `${Math.max(seat.height + 36, 72) / 8.4}%`,
      }} />)}
  </>;
}
