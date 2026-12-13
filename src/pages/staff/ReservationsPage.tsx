import { formatGuests, reservationActionLabel } from '../../utils/format.ts';
import { restaurantDate } from '../../utils/date.ts';
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ReservationTablePlan, type DiningCatalog } from '../../components/staff/ReservationTablePlan';
import { LoadError } from '../../components/ui/LoadError';
import { TableAssignmentPicker } from '../../components/staff/TableAssignmentPicker';
import { operationsApi } from '../../api/operations';
import { trackingApi } from '../../api/tracking';
import { toast } from '../../stores/toastStore';
import { StateBadge, STATE_CONFIG } from '../../components/ui/StateBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { TimelineView } from '../../components/ui/TimelineView';
import { Pagination } from '../../components/ui/Pagination';
import { TableScroll } from '../../components/ui/TableScroll';
import type {
  Reservation,
  BookingState,
  TransitionAction,
  Timeline,
  PageMeta,
} from '../../types';
import {
  Calendar,
  Users,
  AlertOctagon,
  Eye,
  RotateCw,
  ArrowRight,
  ClipboardList,
  LayoutGrid,
  List,
} from 'lucide-react';

export const ReservationsPage: React.FC = () => {
  const today = restaurantDate();

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.get('date') || '') ? searchParams.get('date')! : today;
  const slotFilter = ['lunch', 'dinner', 'all'].includes(searchParams.get('slot') || '') ? searchParams.get('slot')! : 'lunch';
  const requestedState = searchParams.get('state') || 'all';
  const stateFilter = Object.hasOwn(STATE_CONFIG, requestedState) ? requestedState : 'all';
  const requestedPage = Number(searchParams.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const viewMode: 'list' | 'floorplan' = searchParams.get('view') === 'floorplan' ? 'floorplan' : 'list';
  const updateFilters = (changes: Record<string, string | number>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) next.set(key, String(value));
    if (next.get('page') === '1') next.delete('page');
    if (next.get('state') === 'all') next.delete('state');
    if (next.get('view') === 'list') next.delete('view');
    setSearchParams(next, { replace: true });
  };
  const setDate = (value: string) => updateFilters({ date: value || today, page: 1 });
  const setSlotFilter = (value: string) => updateFilters({ slot: value, page: 1 });
  const setStateFilter = (value: string) => updateFilters({ state: value, page: 1 });
  const setPage = (value: number) => updateFilters({ page: value });
  const setViewMode = (value: 'list' | 'floorplan') => updateFilters({ view: value });

  const [catalog, setCatalog] = useState<DiningCatalog | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const queryKey = [date, slotFilter, stateFilter, page, refreshVersion].join(':');
  const [result, setResult] = useState<{ key: string; data: Reservation[]; meta?: PageMeta; error?: boolean } | null>(null);
  const isLoading = result?.key !== queryKey;
  const isRefreshing = isLoading;
  const loadError = !isLoading && result?.error;
  const reservations = !isLoading ? result?.data || [] : [];
  const meta = result?.meta || { page, limit: 25, total: 0, totalPages: 1 };

  // Action Modal State
  const [activeReservation, setActiveReservation] = useState<Reservation | null>(null);
  const [currentAction, setCurrentAction] = useState<TransitionAction | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [tableChoiceVersion, setTableChoiceVersion] = useState(0);
  const [actionReason, setActionReason] = useState<string>('');
  const [isSubmittingAction, setIsSubmittingAction] = useState<boolean>(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  // Timeline Preview Modal
  const [timelineReservation, setTimelineReservation] = useState<Reservation | null>(null);
  const [activeTimeline, setActiveTimeline] = useState<Timeline | null>(null);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState<boolean>(false);

  const fetchTablesAndAreas = useCallback(() => {
    setCatalog(null);
    Promise.all([operationsApi.getTables(), operationsApi.getAreas()])
      .then(([tables, areas]) => setCatalog({ tables, areas }))
      .catch(() => setCatalog({ tables: [], areas: [], error: true }));
  }, []);

  const fetchReservations = (_showLoading = false) => setRefreshVersion(value => value + 1);

  useEffect(() => {
    if (viewMode === 'floorplan') fetchTablesAndAreas();
  }, [viewMode, fetchTablesAndAreas]);

  useEffect(() => {
    let live = true;
    operationsApi.getReservations({ date, slotId: slotFilter === 'all' ? undefined : date + '-' + slotFilter,
      state: stateFilter === 'all' ? undefined : stateFilter as BookingState, page, limit: 25 })
      .then(response => { if (live) setResult({ key: queryKey, ...response }); })
      .catch(() => { if (live) setResult({ key: queryKey, data: [], error: true }); });
    return () => { live = false; };
  }, [date, slotFilter, stateFilter, page, queryKey]);

  // Statistics calculation for the active slot/day
  const stats = {
    total: reservations.length,
    requested: reservations.filter((r) => r.state === 'REQUESTED').length,
    confirmed: reservations.filter((r) => r.state === 'CONFIRMED').length,
    checkedIn: reservations.filter((r) => r.state === 'CHECKED_IN').length,
    seated: reservations.filter((r) => r.state === 'SEATED').length,
    completed: reservations.filter((r) => r.state === 'COMPLETED').length,
  };

  // Open action modal
  const openActionModal = (r: Reservation, action: TransitionAction) => {
    setActiveReservation(r);
    setCurrentAction(action);
    setConflictError(null);
    setActionReason('');

    setSelectedTableId('');
  };

  // Submit transition action
  const handleExecuteAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReservation || !currentAction) return;

    if (currentAction === 'confirm' && !selectedTableId) {
      toast.warning("Choose a suitable table.");
      return;
    }

    if (
      (currentAction === 'reject' || currentAction === 'cancel') &&
      !actionReason.trim()
    ) {
      toast.warning("Enter a reason to continue.");
      return;
    }

    setIsSubmittingAction(true);
    setConflictError(null);

    try {
      await operationsApi.executeAction(activeReservation.bookingId, currentAction, {
        expectedVersion: activeReservation.version,
        tableIds: currentAction === 'confirm' ? selectedTableId.split(',') : undefined,
        reason: actionReason.trim() || undefined,
      });

      toast.success(
        `Reservation ${activeReservation.bookingId.slice(0, 8)} updated.`
      );

      setActiveReservation(null);
      setCurrentAction(null);
      fetchReservations(false);
    } catch (err: any) {
      const msg = err.message || '';
      if (currentAction === 'confirm') { setSelectedTableId(''); setTableChoiceVersion(value => value + 1); }
      if (['RESERVATION_VERSION_CONFLICT', 'VERSION_CONFLICT'].includes(err.code) || msg.includes('Stale aggregateVersion')) {
        setConflictError(
          "This reservation was updated by someone else. Reloading the latest details…"
        );
        setActiveReservation(null); setCurrentAction(null);
        toast.warning('This reservation changed. Review its latest details before trying again.');
        fetchReservations(false);
      } else if (err.code === 'TABLE_CONFLICT' || msg.includes('Table already allocated') || msg.includes('TABLE_CONFLICT')) {
        setConflictError(
          "That table is already assigned for this dining time. Please choose another."
        );
      } else {
        setConflictError(msg || "The action couldn’t be completed. Please try again.");
      }
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Open timeline modal
  const handleViewTimeline = async (r: Reservation) => {
    setTimelineReservation(r);
    setIsLoadingTimeline(true);
    try {
      const data = await trackingApi.getTimeline(r.bookingId);
      setActiveTimeline(data);
    } catch {
      setActiveTimeline(null);
    } finally {
      setIsLoadingTimeline(false);
    }
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header & Metrics Dashboard */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Reservations
          </h1>
        </div>

        {/* View Switcher & Refresh */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {/* Switch View Mode */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`site-button site-button-compact ${viewMode === 'list' ? 'site-button-primary' : 'site-button-secondary'}`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
            <button
              onClick={() => setViewMode('floorplan')}
              aria-pressed={viewMode === 'floorplan'}
              className={`site-button site-button-compact ${viewMode === 'floorplan' ? 'site-button-primary' : 'site-button-secondary'}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Table plan
            </button>
          </div>

          <button
            onClick={() => fetchReservations(false)}
            disabled={isRefreshing}
            className="site-button site-button-secondary"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Reservation metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="app-panel p-4">
          <span className="app-label text-ink-500 block">
            Reservations on this page
          </span>
          <span className="app-stat-value text-ink-900 mt-1 block">
            {stats.total}
          </span>
        </div>

        <div className="app-panel p-4">
          <span className="app-label text-brand-700 block">
            <span>Pending confirmation</span>
          </span>
          <span className="app-stat-value text-brand-900 mt-1 block">
            {stats.requested}
          </span>
        </div>

        <div className="app-panel p-4">
          <span className="app-label text-brand-700 block">
            Confirmed
          </span>
          <span className="app-stat-value text-brand-900 mt-1 block">
            {stats.confirmed}
          </span>
        </div>

        <div className="app-panel p-4">
          <span className="app-label text-purple-700 block">
            Checked in
          </span>
          <span className="app-stat-value text-purple-900 mt-1 block">
            {stats.checkedIn}
          </span>
        </div>

        <div className="app-panel p-4">
          <span className="app-label text-emerald-700 block">
            Seated
          </span>
          <span className="app-stat-value text-emerald-900 mt-1 block">
            {stats.seated}
          </span>
        </div>

        <div className="app-panel p-4">
          <span className="app-label text-ink-500 block">
            Complete
          </span>
          <span className="app-stat-value text-ink-700 mt-1 block">
            {stats.completed}
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="app-panel p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="reservation-date" className="app-label block text-ink-700 mb-1.5">
            Dining date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reservation-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
              }}
              className="app-input w-full pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reservation-slot" className="app-label block text-ink-700 mb-1.5">
            Dining time
          </label>
          <select
            id="reservation-slot"
            value={slotFilter}
            onChange={(e) => {
              setSlotFilter(e.target.value);
            }}
            className="app-input w-full"
          >
            <option value="lunch">Lunch (11:30–13:00)</option>
            <option value="dinner">Dinner (18:00–19:30)</option>
            <option value="all">All dining times</option>
          </select>
        </div>

        <div>
          <label htmlFor="reservation-status" className="app-label block text-ink-700 mb-1.5">
            Status
          </label>
          <select
            id="reservation-status"
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
            }}
            className="app-input w-full"
          >
            <option value="all">All statuses</option>
            <option value="REQUESTED">Pending confirmation</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CHECKED_IN">Checked in</option>
            <option value="SEATED">Seated</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REJECTED">Declined</option>
            <option value="NO_SHOW">No-show</option>
          </select>
        </div>
      </div>

      {viewMode === 'floorplan' && <div className="space-y-6">
        {loadError && <LoadError message="We couldn’t load the filtered reservation counts. Please try again." onRetry={() => fetchReservations()} />}
        {(slotFilter === 'all' ? ['lunch', 'dinner'] : [slotFilter]).map(code => <ReservationTablePlan
          key={code} slotId={date + '-' + code} refreshKey={refreshVersion}
          catalog={catalog} onRetryCatalog={fetchTablesAndAreas}
        />)}
      </div>}

      {/* VIEW 2: Traditional List Mode (Danh sách điều phối chi tiết) */}
      {viewMode === 'list' && (
        <>
          {isLoading ? (
            <LoadingSpinner size="lg" label="Loading reservations…" className="py-20" />
          ) : loadError ? <LoadError message="We couldn’t load reservations. Please try again." onRetry={() => fetchReservations()} /> : reservations.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No matching reservations"
              description={`No reservations found for ${date} with the current filters.`}
            />
          ) : (
            <div className="app-table-panel">
              <TableScroll label="Reservations">
                <table className="app-table app-table-reservations text-left text-ink-700">
                  <colgroup><col /><col /><col /><col /><col /><col /></colgroup>
                  <thead className="bg-ink-50/80 border-b border-ink-100 text-sm font-semibold text-ink-500">
                    <tr>
                      <th className="px-5 py-3.5">Reservation</th>
                      <th className="px-5 py-3.5">Dining details</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Assigned table</th>
                      <th className="px-5 py-3.5">Notes</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100 font-medium">
                    {reservations.map((r) => {
                      return (
                        <tr key={r.bookingId} className="hover:bg-brand-50/40 transition">
                          {/* Booking ID & Version */}
                          <td className="px-5 py-3.5">
                            <div className="tabular-nums font-semibold text-ink-900" title={r.bookingId}>
                              {r.bookingId.slice(0, 8)}...
                            </div>
                          </td>

                          {/* Slot & Party size */}
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-ink-900 whitespace-nowrap">{r.slotId}</div>
                            <div className="text-sm text-ink-500 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                              <Users className="w-3 h-3 shrink-0 text-ink-500" />
                              <span>{formatGuests(r.partySize)}</span>
                            </div>
                            {r.contactPhone && <div className="app-table-copy text-sm text-ink-500 mt-1">Phone: {r.contactPhone}</div>}
                          </td>

                          {/* State Badge */}
                          <td className="px-5 py-3.5">
                            <StateBadge state={r.state} size="sm" />
                          </td>

                          {/* Table Allocation */}
                          <td className="px-5 py-3.5">
                            {r.tableId ? (
                              <span className="app-table-copy inline-block tabular-nums text-sm font-semibold px-2 py-0.5 rounded-lg bg-ink-900 text-white">
                                {r.tableIds?.join(', ') || r.tableId}
                              </span>
                            ) : (
                              <span className="text-ink-500 text-sm italic">Not assigned</span>
                            )}
                          </td>

                          {/* Note */}
                          <td className="px-5 py-3.5">
                            {r.note && r.note.length > 100 ? (
                              <details className="app-table-note app-table-copy text-sm text-ink-600">
                                <summary>
                                  <span className="app-table-note-preview line-clamp-3">{r.note}</span>
                                  <span className="app-table-note-more">Read full note</span>
                                  <span className="app-table-note-less">Collapse note</span>
                                </summary>
                                <p>{r.note}</p>
                              </details>
                            ) : <p className="app-table-copy text-sm text-ink-600">{r.note || '—'}</p>}
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-3.5 text-right">
                            <div className="app-table-actions">
                              {/* 1. Confirm: REQUESTED -> CONFIRMED */}
                              {r.state === 'REQUESTED' && (
                                <>
                                  <button
                                    onClick={() => openActionModal(r, 'confirm')}
                                    className="site-button site-button-compact site-button-primary"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'reject')}
                                    className="site-button site-button-compact site-button-danger"
                                  >
                                    Decline
                                  </button>
                                  <button type="button" onClick={() => openActionModal(r, 'cancel')} className="site-button site-button-compact site-button-secondary">
                                    Cancel
                                  </button>
                                </>
                              )}

                              {/* 2. Check-in: CONFIRMED -> CHECKED_IN */}
                              {r.state === 'CONFIRMED' && (
                                <>
                                  <button
                                    onClick={() => openActionModal(r, 'check-in')}
                                    className="site-button site-button-compact site-button-primary"
                                  >
                                    Check-in
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'no-show')}
                                    className="site-button site-button-compact site-button-secondary"
                                  >
                                    No-show
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'cancel')}
                                    className="site-button site-button-compact site-button-danger"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}

                              {/* 3. Seat: CHECKED_IN -> SEATED */}
                              {r.state === 'CHECKED_IN' && (
                                <button
                                  onClick={() => openActionModal(r, 'seat')}
                                  className="site-button site-button-compact site-button-primary"
                                >
                                  Seat guests
                                </button>
                              )}

                              {/* 4. Complete: SEATED -> COMPLETED */}
                              {r.state === 'SEATED' && (
                                <button
                                  onClick={() => openActionModal(r, 'complete')}
                                  className="site-button site-button-compact site-button-primary"
                                >
                                  Complete
                                </button>
                              )}

                              {/* Direct Detail Link */}
                              <Link
                                to={`/staff/reservations/${r.bookingId}`}
                                state={{ from: location }}
                                className="site-button site-button-compact site-button-secondary site-button-icon"
                                title="Reservation details and history"
                              >
                                <ArrowRight className="w-4 h-4" />
                              </Link>

                              {/* Timeline Modal Preview */}
                              <button
                                onClick={() => handleViewTimeline(r)}
                                className="site-button site-button-compact site-button-secondary site-button-icon"
                                title="View reservation history"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </TableScroll>

              {meta.totalPages > 1 && (
                  <Pagination
                    meta={meta}
                    onPageChange={(p) => setPage(p)}
                  />
              )}
            </div>
          )}
        </>
      )}

      {/* Action Transition Modal */}
      <Modal
        isOpen={Boolean(activeReservation && currentAction)}
        onClose={() => {
          setActiveReservation(null);
          setCurrentAction(null);
        }}
        title={reservationActionLabel(currentAction)}
      >
        <form onSubmit={handleExecuteAction} className="space-y-4 text-sm text-ink-700">
          {/* Conflict Error Notice if raised */}
          {conflictError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-start gap-2.5 animate-in shake">
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{conflictError}</div>
            </div>
          )}

          {currentAction === 'confirm' && activeReservation && <TableAssignmentPicker
            slotId={activeReservation.slotId} partySize={activeReservation.partySize} requestedTableIds={activeReservation.requestedTableIds}
            selectedId={selectedTableId} onSelect={setSelectedTableId} refreshKey={tableChoiceVersion}
            disabled={isSubmittingAction}
          />}

          {/* Reason Input for Reject / Cancel */}
          {(currentAction === 'reject' || currentAction === 'cancel' || currentAction === 'no-show') && (
            <div>
              <label htmlFor="action-reason" className="app-label block text-ink-900 mb-1.5">
                Reason ({currentAction === 'no-show' ? "optional" : "required"})
              </label>
              <textarea
                id="action-reason"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="For example: Unable to contact the guest, or no suitable table is available."
                required={currentAction === 'reject' || currentAction === 'cancel'}
                rows={3}
                className="app-input w-full"
              />
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveReservation(null);
                setCurrentAction(null);
              }}
              className="site-button site-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingAction || (currentAction === 'confirm' && !selectedTableId)}
              className="site-button site-button-primary disabled:opacity-50"
            >
              {isSubmittingAction ? (
                <>
                  <LoadingSpinner size="sm" />
                  Processing…
                </>
              ) : (
                reservationActionLabel(currentAction)
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Timeline Modal Preview */}
      <Modal
        isOpen={Boolean(timelineReservation)}
        onClose={() => setTimelineReservation(null)}
        title={`Reservation history — ${timelineReservation?.bookingId.slice(0, 8)}`}
        maxWidth="lg"
      >
        {isLoadingTimeline ? (
          <LoadingSpinner size="md" label="Loading reservation history…" className="py-12" />
        ) : (
          <div className="space-y-4">
            <TimelineView timeline={activeTimeline} />
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setTimelineReservation(null)}
                className="site-button site-button-primary"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
