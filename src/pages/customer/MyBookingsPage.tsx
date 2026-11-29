import { formatGuests } from '../../utils/format.ts';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/booking';
import { StateBadge, STATE_CONFIG } from '../../components/ui/StateBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { LoadError } from '../../components/ui/LoadError';
import type { Booking, BookingState, PageMeta } from '../../types';
import {
  Calendar,
  Users,
  Utensils,
  ArrowRight,
  Plus,
  BookmarkCheck,
} from 'lucide-react';

export const MyBookingsPage: React.FC = () => {
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const [attempt, setAttempt] = useState(0);
  const key = `${selectedState}:${page}:${attempt}`;
  const [result, setResult] = useState<{ key: string; data: Booking[]; meta?: PageMeta; error?: boolean } | null>(null);
  const isLoading = result?.key !== key;
  const loadError = !isLoading && result?.error;
  const bookings = !isLoading ? result?.data || [] : [];
  const meta = result?.meta || { page, limit: 10, total: 0, totalPages: 1 };

  useEffect(() => {
    let live = true;
    bookingApi.getMyBookings({ state: selectedState === 'ALL' ? undefined : selectedState as BookingState, page, limit: 10 })
      .then(response => { if (live) setResult({ key, ...response }); })
      .catch(() => { if (live) setResult({ key, data: [], error: true }); });
    return () => { live = false; };
  }, [selectedState, page, key]);

  const filterTabs = [
    { key: 'ALL', label: "All" },
    { key: 'REQUESTED', label: "Pending confirmation" },
    { key: 'CONFIRMED', label: "Confirmed" },
    { key: 'CHECKED_IN', label: "Checked in" },
    { key: 'SEATED', label: "Seated" },
    { key: 'COMPLETED', label: "Completed" },
    { key: 'CANCELLED', label: "Cancelled" },
    { key: 'REJECTED', label: "Declined" },
    { key: 'NO_SHOW', label: "No-show" },
  ];

  const parseSlot = (slotId: string) => {
    const parts = slotId.split('-');
    if (parts.length >= 4) {
      const date = parts.slice(0, 3).join('-');
      const slot = parts[3];
      return { date, slot: slot === 'lunch' ? "Lunch (11:30)" : "Dinner (18:00)" };
    }
    return { date: slotId, slot: '' };
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Page Header */}
      <div className="app-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="app-page-title">
            My reservations
          </h1>
          <p className="text-sm text-ink-500 mt-1">
            Follow your requests, table assignments, and past visits.
          </p>
        </div>

        <Link
          to="/bookings/new"
          className="site-button site-button-primary shrink-0"
        >
          <Plus className="w-4 h-4" />
          New reservation
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setSelectedState(tab.key);
              setPage(1);
            }}
            className={`min-h-11 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
              selectedState === tab.key
                ? 'bg-brand-600 text-white shadow-xs'
                : 'bg-white border border-ink-200 text-ink-600 hover:bg-ink-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading reservations…" className="py-20" />
      ) : loadError ? <LoadError message="We couldn’t load your reservations. Please try again." onRetry={() => setAttempt(value => value + 1)} /> : bookings.length === 0 ? (
        <EmptyState
          icon={BookmarkCheck}
          title="No reservations found"
          description={
            selectedState === 'ALL'
              ? "You haven’t requested a reservation yet."
              : `No reservations are currently ${STATE_CONFIG[selectedState as BookingState].label.toLowerCase()}.`
          }
          action={
            <Link
              to="/bookings/new"
              className="site-button site-button-primary"
            >
              <Plus className="w-4 h-4" />
              Request a table
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => {
              const { date, slot } = parseSlot(b.slotId);

              return (
                <div
                  key={b.bookingId}
                  className="app-panel p-6 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <StateBadge state={b.state} size="md" />
                      <span className="app-meta">
                        Version {b.version}
                      </span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-base font-semibold text-ink-900">
                        <Calendar className="w-4 h-4 text-brand-600 shrink-0" />
                        <span>{date}</span>
                        <span className="text-sm font-medium text-ink-600">{slot}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-sm text-ink-600">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-ink-500" />
                          <span>{formatGuests(b.partySize)}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-ink-500" />
                          <span>
                            {b.tableId ? `Table: ${b.tableId}` : "Table not assigned"}
                          </span>
                        </div>
                      </div>

                      {b.note && (
                        <p className="text-sm text-ink-500 mt-4 line-clamp-2">
                          "{b.note}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-ink-100 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
                    <span className="text-ink-500 truncate max-w-[150px]" title={b.bookingId}>
                      ID: {b.bookingId.slice(0, 8)}...
                    </span>

                    <Link
                      to={`/bookings/${b.bookingId}`}
                      className="inline-flex items-center gap-2 min-h-11 font-medium text-brand-600 hover:text-brand-700 transition"
                    >
                      View reservation
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </div>
      )}
    </div>
  );
};
