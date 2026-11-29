import { formatGuests } from '../../utils/format.ts';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import type { StatsSummary, Table } from '../../types';
import {
  Calendar,
  RotateCw,
  CheckCircle,
  Clock,
  UserCheck,
  Utensils,
  CheckCircle2,
  XCircle,
  UserX,
  TrendingUp,
  ArrowRight,
  Grid3X3,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState<string>(today);
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchDashboardData = async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    setIsRefreshing(true);
    try {
      const [sData, tData] = await Promise.all([
        operationsApi.getStatsSummary(date),
        operationsApi.getTables(),
      ]);
      setStats(sData);
      setTables(tData);
    } catch {
      setStats(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(true);
  }, [date]);

  const totalTables = tables.length;
  const activeTables = tables.filter((t) => t.active).length;
  const totalCapacity = tables.reduce((acc, t) => acc + (t.active ? t.capacity : 0), 0);

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Restaurant dashboard
          </h1>
          <p className="app-meta mt-2">
            See daily reservations, service progress, and seating capacity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Calendar className="w-4 h-4 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              aria-label="Dining date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="app-input pl-10"
            />
          </div>

          <button
            onClick={() => fetchDashboardData(false)}
            disabled={isRefreshing}
            className="site-button site-button-secondary site-button-icon"
            title="Refresh statistics"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading dashboard…" className="py-24" />
      ) : !stats ? (
        <div className="app-panel text-center py-20">
          <p className="text-ink-500 text-sm">We couldn’t load statistics for this date. Please try again.</p>
        </div>
      ) : (
        <>
          {/* Top Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Total reservations</p>
                <p className="app-stat-value text-ink-900 mt-1">{stats.total}</p>
                <p className="text-sm text-ink-500 mt-0.5">Date: {date}</p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Confirmed</p>
                <p className="app-stat-value text-brand-600 mt-1">{stats.confirmed}</p>
                <p className="text-sm text-ink-500 mt-0.5">Table assigned</p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Checked in</p>
                <p className="app-stat-value text-sky-600 mt-1">{stats.checkedIn}</p>
                <p className="text-sm text-ink-500 mt-0.5">Guests have arrived</p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
            </div>

            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Completed</p>
                <p className="app-stat-value text-emerald-600 mt-1">{stats.completed}</p>
                <p className="text-sm text-ink-500 mt-0.5">Meal finished</p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Status breakdown progress bars */}
            <div className="app-panel lg:col-span-2 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="app-section-title text-ink-900">Reservations by status</h3>
                <span className="text-sm tabular-nums text-ink-500">Total: {stats.total} bookings</span>
              </div>

              <div className="space-y-4 text-sm font-semibold">
                {/* Requested */}
                <div>
                  <div className="flex justify-between text-ink-700 mb-1">
                    <span className="flex items-center gap-1.5 text-brand-600">
                      <Clock className="w-3.5 h-3.5" /> Pending confirmation
                    </span>
                    <span>{stats.requested}</span>
                  </div>
                  <div className="w-full bg-ink-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-brand-500 h-2.5 rounded-full transition-colors duration-500"
                      style={{ width: `${stats.total ? (stats.requested / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Confirmed */}
                <div>
                  <div className="flex justify-between text-ink-700 mb-1">
                    <span className="flex items-center gap-1.5 text-brand-600">
                      <CheckCircle className="w-3.5 h-3.5" /> Confirmed
                    </span>
                    <span>{stats.confirmed}</span>
                  </div>
                  <div className="w-full bg-ink-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-brand-500 h-2.5 rounded-full transition-colors duration-500"
                      style={{ width: `${stats.total ? (stats.confirmed / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Checked in */}
                <div>
                  <div className="flex justify-between text-ink-700 mb-1">
                    <span className="flex items-center gap-1.5 text-sky-600">
                      <UserCheck className="w-3.5 h-3.5" /> Checked in
                    </span>
                    <span>{stats.checkedIn}</span>
                  </div>
                  <div className="w-full bg-ink-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-sky-500 h-2.5 rounded-full transition-colors duration-500"
                      style={{ width: `${stats.total ? (stats.checkedIn / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Completed */}
                <div>
                  <div className="mb-1 flex justify-between text-ink-700"><span className="flex items-center gap-1.5 text-teal-700"><Utensils className="h-3.5 w-3.5" />Seated</span><span>{stats.seated ?? 0}</span></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-ink-100"><div className="h-2.5 bg-teal-500" style={{ width: `${stats.total ? ((stats.seated ?? 0) / stats.total) * 100 : 0}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-ink-700 mb-1">
                    <span className="flex items-center gap-1.5 text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                    <span>{stats.completed}</span>
                  </div>
                  <div className="w-full bg-ink-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-colors duration-500"
                      style={{ width: `${stats.total ? (stats.completed / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Cancelled */}
                <div>
                  <div className="flex justify-between text-ink-700 mb-1">
                    <span className="flex items-center gap-1.5 text-ink-500">
                      <XCircle className="w-3.5 h-3.5" /> Cancelled
                    </span>
                    <span>{stats.cancelled}</span>
                  </div>
                  <div className="w-full bg-ink-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-ink-400 h-2.5 rounded-full transition-colors duration-500"
                      style={{ width: `${stats.total ? (stats.cancelled / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* No Show */}
                <div>
                  <div className="mb-1 flex justify-between text-ink-700"><span className="flex items-center gap-1.5 text-rose-700"><XCircle className="h-3.5 w-3.5" />Declined</span><span>{stats.rejected ?? 0}</span></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-ink-100"><div className="h-2.5 bg-rose-500" style={{ width: `${stats.total ? ((stats.rejected ?? 0) / stats.total) * 100 : 0}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-ink-700 mb-1">
                    <span className="flex items-center gap-1.5 text-stone-500">
                      <UserX className="w-3.5 h-3.5" /> No-show
                    </span>
                    <span>{stats.noShow}</span>
                  </div>
                  <div className="w-full bg-ink-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-stone-500 h-2.5 rounded-full transition-colors duration-500"
                      style={{ width: `${stats.total ? (stats.noShow / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Restaurant capacity overview */}
            <div className="app-panel p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="app-section-title text-ink-900 mb-4 flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 text-brand-600" />
                  Seating capacity
                </h3>

                <div className="space-y-4 text-sm">
                  <div className="py-3">
                    <p className="text-ink-500">Active tables</p>
                    <p className="app-stat-value text-brand-900 mt-0.5">
                      {activeTables} / {totalTables} tables
                    </p>
                  </div>

                  <div className="py-3 border-t border-ink-100">
                    <p className="text-ink-500">Total seating capacity</p>
                    <p className="app-stat-value text-ink-900 mt-0.5">
                      {formatGuests(totalCapacity)} per dining time
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-ink-100">
                <Link
                  to="/staff/reservations"
                  className="site-button site-button-primary w-full"
                >
                  Open reservations
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/manager/tables"
                  className="site-button site-button-secondary w-full"
                >
                  Manage tables and dining areas
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
