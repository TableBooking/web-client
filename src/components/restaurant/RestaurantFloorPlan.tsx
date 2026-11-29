import { useState } from 'react';
import { Armchair, Check, ChevronDown, Expand, Leaf, MoveHorizontal, Shrink, Users } from 'lucide-react';
import type { PlanTable } from '../../types';
import { compatibleSeating, isPrivate, seatingCapacity } from '../../utils/seating';
import { FloorPlanArtwork } from './FloorPlanArtwork';
import './floor-plan.css';

export function RestaurantFloorPlan({ tables, selectedIds = [], onSelect, onClear, disabled = false, areaId = 'all', floor, onFloorChange }: {
  tables: PlanTable[]; selectedIds?: string[]; onSelect?: (id: string) => void; disabled?: boolean;
  areaId?: string; floor: number; onFloorChange: (floor: number) => void;
  onClear?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const selected = tables.filter(t => selectedIds.includes(t.id));
  const visible = tables.filter(t => (t.floor ?? 1) === floor);
  const reason = (t: PlanTable) => !t.available ? 'Unavailable' : areaId !== 'all' && t.areaId !== areaId ? 'Different area'
    : !selectedIds.includes(t.id) && selected.length > 0 && !compatibleSeating([...selected,t]) ? 'Choose separately' : null;
  return <div className="restaurant-plan">
    <div className="plan-toolbar">
      <div className="plan-floors" role="group" aria-label="Restaurant floor">
        {[1,2].map(n => <button key={n} type="button" aria-pressed={floor === n} onClick={() => onFloorChange(n)}>Floor {n}</button>)}
      </div>
      <div className="plan-toolbar-actions">
        <span className="plan-scroll-cue"><MoveHorizontal size={16} aria-hidden="true" />Scroll</span>
        <button type="button" className="plan-scale" onClick={() => setExpanded(v => !v)} aria-pressed={expanded}>{expanded ? <Shrink size={17} /> : <Expand size={17} />}{expanded ? 'Fit plan' : 'Enlarge'}</button>
      </div>
    </div>
    <div className="plan-scroll" tabIndex={0} role="region" aria-label="Restaurant floor plan. Scroll horizontally to explore both sides of the plan.">
      <div className={`plan-canvas ${expanded ? 'is-expanded' : ''}`}>
        <FloorPlanArtwork floor={floor} tables={visible} selectedIds={selectedIds} reason={reason} disabled={disabled} onSelect={onSelect} />
      </div>
    </div>
    {onSelect && <details className="plan-table-list"><summary><Armchair size={17} />Choose from a table list<span>Floor {floor}</span><ChevronDown className="plan-disclosure-icon" size={18} aria-hidden="true" /></summary><div className="plan-list-grid">{visible.map(t => {
      const picked = selectedIds.includes(t.id);
      return <button key={t.id} type="button" aria-pressed={picked} disabled={disabled || !t.available || areaId !== 'all' && t.areaId !== areaId || !picked && selected.length > 0 && !compatibleSeating([...selected,t])} onClick={() => onSelect(t.id)}>
        {t.areaId === 'garden' ? <Leaf size={17} /> : <Armchair size={17} />}<span><strong>{t.id} · {t.name || 'Table'}</strong><small>{t.capacity} seats · {picked ? 'Selected' : reason(t) || 'Available'}</small></span>{picked && <Check size={17} />}
      </button>;
    })}</div></details>}
    {!!selected.length && <div className="plan-selection" role="status"><Check size={19} /><span><strong>{selected.map(t => t.id).join(', ')} · {selected.length} {selected.length === 1 && isPrivate(selected[0]) ? 'private room' : selected.length === 1 ? 'table' : 'tables'}</strong><small><Users size={14} />{seatingCapacity(selected)} seats · Floor {selected[0].floor ?? 1}</small></span>{onClear && <button type="button" disabled={disabled} onClick={onClear}>Clear selection</button>}</div>}
  </div>;
}
