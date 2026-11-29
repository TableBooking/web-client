import { formatGuests } from '../../utils/format.ts';
import { DepositPanel } from '../../components/booking/DepositPanel';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingApi } from '../../api/booking';
import { trackingApi } from '../../api/tracking';
import { publicApi } from '../../api/public';
import { toast } from '../../stores/toastStore';
import { StateBadge } from '../../components/ui/StateBadge';
import { TimelineView } from '../../components/ui/TimelineView';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { generateIcsFile, getGoogleCalendarUrl } from '../../utils/calendar';
import type { Booking, Timeline, CancellationCommand, Restaurant } from '../../types';
import {
  Calendar,
  Clock,
  Users,
  Utensils,
  AlertTriangle,
  ArrowLeft,
  RotateCw,
  XCircle,
  CheckCircle2,
  ShieldAlert,
  Download,
  MapPin,
} from 'lucide-react';

export const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Cancellation Modal & Command Tracking
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [activeCommand, setActiveCommand] = useState<CancellationCommand | null>(null);
  const [pendingCommandId, setPendingCommandId] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    publicApi.getRestaurant().then(data => { if (live) setRestaurant(data); }).catch(() => {});
    return () => { live = false; };
  }, []);

  const fetchDetails = useCallback(async (showLoading = false) => {
    if (!id) return;
    if (showLoading) setIsLoading(true);
    setIsRefreshing(true);
    try {
      const [bData, tData] = await Promise.all([
        bookingApi.getBooking(id),
        trackingApi.getTimeline(id).catch(() => null),
      ]);
      setBooking(bData);
      if (tData) setTimeline(tData);
    } catch (err: any) {
      toast.error(err.message || "Reservation not found");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails(true);

    // Auto-poll every 5 seconds for live status updates
    const interval = setInterval(() => {
      fetchDetails(false);
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchDetails]);

  useEffect(() => {
    if (!pendingCommandId) return;
    let stopped = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      attempts++;
      try {
        const command = await bookingApi.getCommandStatus(pendingCommandId);
        if (stopped) return;
        setActiveCommand(command);
        if (command.status !== 'PENDING') {
          setPendingCommandId(null);
          if (command.status === 'ACCEPTED') toast.success("Your cancellation request was accepted.");
          else toast.error(`Cancellation declined: ${command.reason || "This reservation can no longer be cancelled online."}`);
          await fetchDetails(false);
          return;
        }
      } catch {
        if (stopped) return;
      }
      if (attempts < 45) timer = setTimeout(poll, 2000);
      else {
        setPendingCommandId(null);
        toast.info("Your cancellation is still being processed. Please check again shortly.");
      }
    };
    timer = setTimeout(poll, 750);
    return () => { stopped = true; clearTimeout(timer); };
  }, [pendingCommandId, fetchDetails]);

  const handleRequestCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    if (!cancelReason.trim()) {
      toast.warning("Please enter a reason for cancelling.");
      return;
    }

    setIsCancelling(true);
    try {
      const receipt = await bookingApi.requestCancellation(id, cancelReason);
      toast.info("Your cancellation request has been sent. The restaurant will review it.");
      setIsCancelModalOpen(false);
      setPendingCommandId(receipt.commandId);
    } catch (err: any) {
      toast.error(err.message || "We couldn’t send your cancellation request. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Loading reservation details…" className="py-24" />;
  }

  if (!booking) {
    return (
      <div className="site-container app-content text-center">
        <h1 className="app-page-title">Reservation not found</h1>
        <p className="text-sm text-ink-500 mt-2">
          This reservation is unavailable or you don’t have permission to view it.
        </p>
        <Link
          to="/bookings"
          className="site-button site-button-primary mt-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to my reservations
        </Link>
      </div>
    );
  }

  const canCancel =
    !pendingCommandId && (booking.state === 'REQUESTED' || booking.state === 'CONFIRMED');

  const isDinner = booking.slotId.endsWith('-dinner');
  const dateStr = booking.slotId.slice(0, 10);

  return (
    <div className="site-container app-content space-y-8">
      {/* Top Navigation & Action Toolbar */}
      <div className="app-page-header flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/bookings"
            className="site-button site-button-secondary site-button-compact shrink-0"
            title="Back to reservations"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="app-page-title">
              Your reservation
            </h1>
            <p className="app-meta mt-2 break-all">Reference: {booking.bookingId}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* Add to Google Calendar */}
          <a
            href={getGoogleCalendarUrl({
              bookingId: booking.bookingId,
              slotId: booking.slotId,
              partySize: booking.partySize,
              tableId: booking.tableId,
                restaurantName: restaurant?.name,
                address: restaurant?.address,
            })}
            target="_blank"
            rel="noreferrer"
            className="site-button site-button-secondary site-button-compact"
            title="Add to Google Calendar"
          >
            <Calendar className="w-3.5 h-3.5 text-brand-600" />
            Google Calendar
          </a>

          {/* Download .ICS file */}
          <button
            onClick={() =>
              generateIcsFile({
                bookingId: booking.bookingId,
                slotId: booking.slotId,
                partySize: booking.partySize,
                tableId: booking.tableId,
                restaurantName: restaurant?.name,
                address: restaurant?.address,
              })
            }
            className="site-button site-button-secondary site-button-compact"
            title="Download a calendar file for Apple Calendar or Outlook"
          >
            <Download className="w-3.5 h-3.5 text-brand-600" />
            Download .ics
          </button>

          {/* Refresh button */}
          <button
            onClick={() => fetchDetails(false)}
            disabled={isRefreshing}
            className="site-button site-button-secondary site-button-compact"
            title="Refresh status"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          {/* Request Cancel Button */}
          {canCancel && (
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="site-button site-button-danger site-button-compact"
            >
              <XCircle className="w-3.5 h-3.5" />
              Request cancellation
            </button>
          )}
        </div>
      </div>

      {/* Cancellation command feedback if active */}
      {activeCommand && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between text-sm animate-in fade-in ${
            activeCommand.status === 'ACCEPTED'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : activeCommand.status === 'REJECTED'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-brand-50 border-brand-200 text-brand-900'
          }`}
        >
          <div className="flex items-center gap-3">
            {activeCommand.status === 'ACCEPTED' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            ) : activeCommand.status === 'REJECTED' ? (
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
            ) : (
              <LoadingSpinner size="sm" />
            )}
            <div>
              <p className="font-semibold text-sm">
                Cancellation request ({activeCommand.commandId.slice(0, 8)}...):{' '}
                <span>{activeCommand.status.charAt(0) + activeCommand.status.slice(1).toLowerCase()}</span>
              </p>
              {activeCommand.reason && (
                <p className="text-sm mt-0.5 opacity-90">{activeCommand.reason}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reservation details */}
      {booking.depositRequired && <DepositPanel key={booking.bookingId} bookingId={booking.bookingId} allowTransfer={booking.state === 'REQUESTED'} />}
      <div className="app-panel overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-ink-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="app-section-title">
              {restaurant?.name || 'Restaurant'}
            </h2>
            {restaurant && <div className="app-meta flex items-start gap-2 mt-2">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{[restaurant.address, restaurant.phone].filter(Boolean).join(', ')}</span>
            </div>}
          </div>

          <div className="text-right">
            <span className="app-meta block">Current status</span>
            <div className="mt-1">
              <StateBadge state={booking.state} size="lg" />
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 text-sm text-ink-700">
          {/* Col 1: Date & Time */}
          <div className="space-y-2 min-w-0">
            <span className="app-label block">
              Dining time
            </span>
            <div className="text-base font-semibold text-ink-900">
              {dateStr}
            </div>
            <div className="text-sm font-semibold text-brand-700 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{isDinner ? "Dinner (18:00–19:30)" : "Lunch (11:30–13:00)"}</span>
            </div>
          </div>

          {/* Col 2: Party & Table */}
          <div className="space-y-2 min-w-0">
            <span className="app-label block">
              Guests and table
            </span>
            <div className="text-base font-semibold text-ink-900 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-ink-500" />
              <span>{formatGuests(booking.partySize)}</span>
            </div>
            <div className="text-sm font-semibold text-ink-600">
              {booking.tableId ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                  <Utensils className="w-3 h-3" /> Tables: {booking.tableIds?.join(', ') || booking.tableId}
                </span>
              ) : (
                <span className="text-ink-500 font-normal">{booking.requestedTableIds?.length ? `Requested seating: ${booking.requestedTableIds.join(', ')}. Awaiting confirmation.` : 'A table will be assigned when the restaurant confirms your request.'}</span>
              )}
            </div>
          </div>

          {/* Col 3: Contact & Note */}
          <div className="space-y-2 min-w-0">
            <span className="app-label block">
              Contact details and requests
            </span>
            <div className="font-semibold text-ink-900 text-sm">
              {booking.contactPhone ? `Phone: ${booking.contactPhone}` : "No phone number provided"}
            </div>
            <p className="app-meta break-words">
              {booking.note || "No additional notes"}
            </p>
          </div>

          <div className="space-y-2 min-w-0">
              <span className="app-label block">
                Reservation reference
              </span>
              <p className="text-sm text-ink-900 break-all">{booking.bookingId}</p>
              <p className="app-meta">Version {booking.version}</p>
          </div>
        </div>

        <div className="p-6 sm:px-8 border-t border-ink-100 text-sm text-ink-600">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              Cancellation requests must be sent at least 120 minutes before your dining time. Guests arriving more than 15 minutes late may be marked as no-shows.
            </span>
          </div>
        </div>
      </div>

      {/* Reservation history */}
      <div className="app-panel p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-ink-100">
          <div>
            <h2 className="app-section-title">
              Reservation history
            </h2>
            <p className="text-sm text-ink-500 mt-0.5">
              Follow the status of your reservation here. Some updates may take a moment to appear.
            </p>
          </div>
        </div>

        <TimelineView timeline={timeline} />
      </div>

      {/* Cancellation Request Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Request a cancellation"
        description="Send a cancellation request for the restaurant to review."
      >
        <form onSubmit={handleRequestCancel} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-brand-50 border border-brand-200 text-ink-700 text-sm">
            <p className="font-semibold text-brand-800">Before you cancel</p>
            <p className="mt-0.5 leading-relaxed">
              You can request a cancellation at least 120 minutes before your dining time. Requests sent after this deadline will be declined.
            </p>
          </div>

          <div>
            <label htmlFor="cancellation-reason" className="app-label block mb-2">
              Reason for cancelling (required)
            </label>
            <textarea
              id="cancellation-reason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="For example: My plans have changed."
              required
              rows={3}
              className="app-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCancelModalOpen(false)}
              className="site-button site-button-secondary"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isCancelling}
              className="site-button site-button-danger"
            >
              {isCancelling ? (
                <>
                  <LoadingSpinner size="sm" />
                  Sending request…
                </>
              ) : (
                "Send cancellation request"
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
