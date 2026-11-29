import { formatGuests, reservationActionLabel } from '../../utils/format.ts';
import { DepositPanel } from '../../components/booking/DepositPanel';
import type { Deposit } from '../../api/payment';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { TableAssignmentPicker } from '../../components/staff/TableAssignmentPicker';
import { returnPath, reservationsPath } from '../../utils/navigation.ts';
import { operationsApi } from '../../api/operations';
import { trackingApi } from '../../api/tracking';
import { toast } from '../../stores/toastStore';
import { StateBadge } from '../../components/ui/StateBadge';
import { TimelineView } from '../../components/ui/TimelineView';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import type {
  Reservation,
  Table,
  Area,
  TransitionAction,
  Timeline,
} from '../../types';
import {
  ArrowLeft,
  Utensils,
  AlertOctagon,
  RotateCw,
} from 'lucide-react';

export const StaffReservationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [depositState, setDepositState] = useState<{ id: string; status: Deposit['status'] | null } | null>(null);
  const depositStatus = depositState?.id === id ? depositState?.status : null;
  const updateDeposit = useCallback((status: Deposit['status'] | null) => setDepositState({ id: id ?? '', status }), [id]);

  const backPath = returnPath(location.state) || (reservation ? reservationsPath(reservation.slotId) : '/staff/reservations');

  // Transition Action state
  const [actionModal, setActionModal] = useState<TransitionAction | null>(null);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [tableChoiceVersion, setTableChoiceVersion] = useState(0);
  const [actionReason, setActionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  const fetchDetails = async (showLoading = false) => {
    if (!id) return;
    if (showLoading) setIsLoading(true);
    setIsRefreshing(true);
    try {
      const [resData, tData, tablesData, areasData] = await Promise.all([
        operationsApi.getReservation(id),
        trackingApi.getTimeline(id).catch(() => null),
        operationsApi.getTables().catch(() => []),
        operationsApi.getAreas().catch(() => []),
      ]);
      setReservation(resData);
      setTimeline(tData);
      setTables(tablesData);
      setAreas(areasData);
    } catch (err: any) {
      toast.error(err.message || "We couldn’t load the reservation details. Please try again.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDetails(true);
  }, [id]);

  const openAction = (action: TransitionAction) => {
    if (action === 'confirm' && reservation?.depositRequired && depositStatus !== 'PAID') {
      toast.warning('Wait for the full reservation deposit before confirming.');
      return;
    }
    setActionModal(action);
    setConflictError(null);
    setActionReason('');
    setSelectedTableId('');
  };

  const handleExecuteAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservation || !actionModal) return;

    if (actionModal === 'confirm' && !selectedTableId) {
      toast.warning("Please choose a suitable table.");
      return;
    }
    if ((actionModal === 'reject' || actionModal === 'cancel') && !actionReason.trim()) {
      toast.warning("Please enter a reason to continue.");
      return;
    }

    setIsSubmitting(true);
    setConflictError(null);
    try {
      await operationsApi.executeAction(reservation.bookingId, actionModal, {
        expectedVersion: reservation.version,
        tableIds: actionModal === 'confirm' ? selectedTableId.split(',') : undefined,
        reason: actionReason.trim() || undefined,
      });

      toast.success('Reservation updated.');
      setActionModal(null);
      fetchDetails(false);
    } catch (err: any) {
      const msg = err.message || '';
      if (actionModal === 'confirm') { setSelectedTableId(''); setTableChoiceVersion(value => value + 1); }
      if (['RESERVATION_VERSION_CONFLICT', 'VERSION_CONFLICT'].includes(err.code) || msg.includes('Stale aggregateVersion')) {
        setConflictError("This reservation was updated by someone else. Reloading the latest details…");
        setActionModal(null);
        toast.warning('This reservation changed. Review its latest details before trying again.');
        fetchDetails(false);
      } else if (err.code === 'TABLE_CONFLICT' || msg.includes('Table already allocated')) {
        setConflictError("This table is already assigned for the selected dining time. Please choose another.");
      } else {
        setConflictError(msg || "The action couldn’t be completed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Loading reservation details…" className="py-24" />;
  }

  if (!reservation) {
    return (
      <div className="site-container app-content text-center">
        <h2 className="app-section-title text-ink-900">Reservation not found</h2>
        <p className="text-sm text-ink-500 mt-2">This reservation is unavailable or no longer exists.</p>
        <Link
          to={backPath}
          className="site-button site-button-primary mt-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to reservations
        </Link>
      </div>
    );
  }

  const getAreaName = (areaId: string) => {
    return areas.find((a) => a.id === areaId)?.name || areaId;
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header pb-4 border-b border-ink-200">
        <div className="flex min-w-0 flex-col items-start gap-3">
          <Link
            to={backPath}
            className="site-button site-button-secondary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to reservations
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="break-all text-sm tabular-nums text-ink-500">
                Reference: {reservation.bookingId}
              </span>
              <span className="text-sm tabular-nums px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-semibold border border-brand-200">
                v{reservation.version}
              </span>
            </div>
            <h1 className="app-page-title">
              Reservation details
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => fetchDetails(false)}
            disabled={isRefreshing}
            className="site-button site-button-secondary site-button-icon"
            title="Refresh status"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Info Cards Grid */}
      {reservation.depositRequired && <DepositPanel key={reservation.bookingId} bookingId={reservation.bookingId} allowTransfer={false} staff onStatus={updateDeposit} />}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: Status & Actions */}
        <div className="app-panel p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-ink-100">
            <span className="app-label text-ink-500">
              Reservation status
            </span>
            <StateBadge state={reservation.state} size="md" />
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-ink-500">Dining time:</span>
              <span className="font-semibold text-ink-900">{reservation.slotId}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-ink-500">Party size:</span>
              <span className="font-semibold text-ink-900">{formatGuests(reservation.partySize)}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-ink-500">Assigned table:</span>
              <span className="tabular-nums font-semibold text-brand-700">
                {reservation.tableIds?.join(", ") || reservation.tableId || "Not assigned"}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-ink-500">Version:</span>
              <span className="tabular-nums font-semibold text-ink-700">v{reservation.version}</span>
            </div>
          </div>

          {/* Action Buttons based on State Machine */}
          <div className="pt-4 border-t border-ink-100 space-y-2">
            <span className="app-label text-ink-500 block mb-2">
              Available actions
            </span>

            {reservation.state === 'REQUESTED' && (
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => openAction('confirm')}
                  disabled={reservation.depositRequired && depositStatus !== 'PAID'}
                  className="site-button site-button-primary w-full"
                >
                  Confirm reservation
                </button>
                <button
                  onClick={() => openAction('reject')}
                  className="site-button site-button-danger w-full"
                >
                  Decline reservation
                </button>
                <button type="button" onClick={() => openAction('cancel')} className="site-button site-button-secondary w-full">
                  Cancel reservation
                </button>
              </div>
            )}

            {reservation.state === 'CONFIRMED' && (
              <div className="space-y-2">
                <button
                  onClick={() => openAction('check-in')}
                  className="site-button site-button-primary w-full"
                >
                  Check in guests
                </button>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => openAction('no-show')}
                    className="site-button site-button-secondary"
                  >
                    No-show
                  </button>
                  <button
                    onClick={() => openAction('cancel')}
                    className="site-button site-button-danger"
                  >
                    Cancel reservation
                  </button>
                </div>
              </div>
            )}

            {reservation.state === 'CHECKED_IN' && (
              <button
                onClick={() => openAction('seat')}
                className="site-button site-button-primary w-full"
              >
                Seat guests
              </button>
            )}

            {reservation.state === 'SEATED' && (
              <button
                onClick={() => openAction('complete')}
                className="site-button site-button-primary w-full"
              >
                Complete reservation
              </button>
            )}

            {['COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW'].includes(reservation.state) && (
              <p className="text-sm text-ink-500 italic text-center py-2">
                This reservation is closed ({reservation.state}).
              </p>
            )}
          </div>
        </div>

        {/* Middle Card: Customer Information */}
        <div className="app-panel p-6 space-y-4">
          <span className="app-section-title block pb-3 border-b border-ink-100">
            Guest details
          </span>

          <div className="space-y-3 text-sm">
            <div>
              <span className="text-ink-500 block text-sm">Customer ID:</span>
              <span className="tabular-nums text-ink-800 break-all">{reservation.customerId}</span>
            </div>

            <div>
              <span className="text-ink-500 block text-sm">Contact email:</span>
              <span className="font-semibold text-ink-900">{reservation.email || '—'}</span>
            </div>

            <div>
              <span className="text-ink-500 block text-sm">Phone number:</span>
              <span className="font-semibold text-ink-900">{reservation.contactPhone || '—'}</span>
            </div>

            <div>
              <span className="text-ink-500 block text-sm">Guest notes:</span>
              <p className="text-ink-600 italic mt-0.5 bg-ink-50 p-2.5 rounded-xl border border-ink-100">
                {reservation.note || "No additional notes."}
              </p>
            </div>
          </div>
        </div>

        {/* Right Card: Allocated Table Detail */}
        <div className="app-panel p-6 space-y-4">
          <span className="app-section-title block pb-3 border-b border-ink-100">
            Assigned table
          </span>

          {reservation.tableId ? (
            <div className="space-y-3 text-sm">
              <div className="py-3 text-center">
                <span className="text-sm text-brand-700 font-semibold block">Table ID</span>
                <span className="app-stat-value break-words text-brand-900 mt-1 block">
                  {reservation.tableIds?.join(', ') || reservation.tableId}
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-ink-500">Table capacity:</span>
                <span className="font-semibold text-ink-800">
                  {tables.filter(t => (reservation.tableIds?.length ? reservation.tableIds : [reservation.tableId]).includes(t.id)).reduce((sum,t) => sum+t.capacity,0) || '—'} guests
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-ink-500">Dining area:</span>
                <span className="font-semibold text-ink-800">
                  {getAreaName(tables.find((t) => t.id === reservation.tableId)?.areaId || '')}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-ink-500 text-sm space-y-2">
              <Utensils className="w-8 h-8 mx-auto text-ink-300" />
              <p>No table has been assigned yet.</p>
              {reservation.state === 'REQUESTED' && (
                <button
                  onClick={() => openAction('confirm')}
                  disabled={reservation.depositRequired && depositStatus !== 'PAID'}
                  className="site-button site-button-primary mt-2"
                >
                  Choose a table and confirm
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tracking Timeline Section */}
      <div className="app-panel p-6 sm:p-8 space-y-5">
        <div>
          <h3 className="app-section-title text-ink-900 mt-0.5">
            Reservation history
          </h3>
          <p className="text-sm text-ink-500 mt-0.5">
            A chronological record of this reservation’s status changes
          </p>
        </div>

        <TimelineView timeline={timeline} />
      </div>

      {/* Action Modal */}
      <Modal
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={reservationActionLabel(actionModal)}
        description={`Update reservation ${reservation.bookingId.slice(0, 8)} (v${reservation.version})`}
      >
        <form onSubmit={handleExecuteAction} className="space-y-4 text-sm text-ink-700">
          {conflictError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-start gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{conflictError}</div>
            </div>
          )}

          {actionModal === 'confirm' && <TableAssignmentPicker
            slotId={reservation.slotId} partySize={reservation.partySize} requestedTableIds={reservation.requestedTableIds}
            selectedId={selectedTableId} onSelect={setSelectedTableId} refreshKey={tableChoiceVersion}
            disabled={isSubmitting}
          />}

          {(actionModal === 'reject' || actionModal === 'cancel' || actionModal === 'no-show') && (
            <div>
              <label htmlFor="action-reason" className="app-label block text-ink-800 mb-1.5">
                Reason ({actionModal === 'no-show' ? "optional" : "required"})
              </label>
              <textarea
                id="action-reason"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Enter a reason for this action…"
                required={actionModal === 'reject' || actionModal === 'cancel'}
                rows={3}
                className="app-input w-full"
              />
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActionModal(null)}
              className="site-button site-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (actionModal === 'confirm' && (!selectedTableId || reservation.depositRequired && depositStatus !== 'PAID'))}
              className="site-button site-button-primary disabled:opacity-50"
            >
              {isSubmitting ? 'Processing…' : reservationActionLabel(actionModal)}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
