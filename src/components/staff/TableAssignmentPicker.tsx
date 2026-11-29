import { useEffect, useState } from 'react';
import { publicApi } from '../../api/public';
import { compatibleSeating, seatingReady } from '../../utils/seating';
import type { PlanTable } from '../../types';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { LoadError } from '../ui/LoadError';
import { RestaurantFloorPlan } from '../restaurant/RestaurantFloorPlan';

interface Props {
  slotId: string; partySize: number; selectedId: string; onSelect: (id: string) => void;
  refreshKey: number; disabled?: boolean; requestedTableIds?: string[];
}

export function TableAssignmentPicker({ slotId, partySize, onSelect, refreshKey, disabled, requestedTableIds = [] }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [floor, setFloor] = useState(1);
  const [ids, setIds] = useState<string[]>([]);
  const key = `${slotId}:${partySize}:${refreshKey}:${attempt}`;
  const [result, setResult] = useState<{ key: string; tables: PlanTable[]; error?: boolean } | null>(null);
  const loading = result?.key !== key;
  useEffect(() => {
    let live = true;
    setIds([]); onSelect('');
    publicApi.checkAvailability(slotId.slice(0,10),slotId.slice(11),partySize).then(data => {
      if (live) setResult({ key, tables: data.tables ?? [], error: !data.tables });
    }).catch(() => { if (live) setResult({ key, tables: [], error: true }); });
    return () => { live = false; };
  }, [key, slotId, partySize, onSelect]);
  const tables = result?.tables ?? [];
  const select = (next: string[]) => {
    if (next.length > partySize || next.length && !compatibleSeating(tables.filter(t => next.includes(t.id)))) return;
    setIds(next); onSelect(seatingReady(tables,next,partySize) ? next.join(',') : '');
  };
  return <fieldset disabled={disabled} className="min-w-0 space-y-4">
    <legend className="app-section-title mb-3">Assign tables or a private room for {partySize} guests</legend>
    {requestedTableIds.length > 0 && <div className="rounded-xl bg-brand-50 p-4"><p>Guest’s chosen seating: <strong className="font-semibold">{requestedTableIds.join(', ')}</strong></p><button type="button" className="site-button site-button-secondary site-button-compact my-3" disabled={loading || !seatingReady(tables,requestedTableIds,partySize)} onClick={() => { select(requestedTableIds); setFloor(tables.find(t => t.id === requestedTableIds[0])?.floor ?? 1); }}>Use guest’s selection</button><p className="app-meta text-ink-600">If these tables are unavailable, agree on an alternative with the guest.</p></div>}
    {loading ? <LoadingSpinner label="Checking seating availability…" className="py-6" /> : result?.error ? <LoadError message="We couldn’t load available seating." onRetry={() => setAttempt(v => v+1)} /> : <><RestaurantFloorPlan tables={tables} selectedIds={ids} onSelect={id => select(ids.includes(id) ? ids.filter(value => value !== id) : [...ids,id])} onClear={() => select([])} floor={floor} onFloorChange={setFloor} disabled={disabled} /><p className="app-meta text-ink-600">{seatingReady(tables,ids,partySize) ? 'Enough seats selected. You can confirm this reservation.' : 'Choose enough seats in the same area and on the same floor, or one private room.'} Availability is checked again on confirmation.</p></>}
  </fieldset>;
}
