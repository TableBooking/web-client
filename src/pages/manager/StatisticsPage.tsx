import React, { useState, useEffect } from 'react';
import { operationsApi } from '../../api/operations';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import type { StatsSummary } from '../../types';
import {
  Calendar,
  RotateCw,
  BarChart3,
  TrendingUp,
  CheckCircle,
  Clock,
  UserCheck,
  CheckCircle2,
  XCircle,
  UserX,
  PieChart,
  Utensils,
} from 'lucide-react';

export const StatisticsPage: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    setIsRefreshing(true);
    try {
      const data = await operationsApi.getStatsSummary(selectedDate || undefined);
      setStats(data);
    } catch {
      setStats(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats(true);
  }, [selectedDate]);

  const calcPercent = (count: number) => {
    if (!stats || !stats.total) return 0;
    return Math.round((count / stats.total) * 100);
  };

  const statusItems = stats
    ? [
        {
          key: 'requested',
          label: "Pending confirmation",
          count: stats.requested,
          color: 'bg-brand-500',
          textColor: 'text-brand-700',
          bgColor: 'bg-brand-50',
          borderColor: 'border-brand-200',
          icon: Clock,
        },
        {
          key: 'confirmed',
          label: "Confirmed",
          count: stats.confirmed,
          color: 'bg-brand-500',
          textColor: 'text-brand-700',
          bgColor: 'bg-brand-50',
          borderColor: 'border-brand-200',
          icon: CheckCircle,
        },
        {
          key: 'checkedIn',
          label: "Checked in",
          count: stats.checkedIn,
          color: 'bg-sky-500',
          textColor: 'text-sky-700',
          bgColor: 'bg-sky-50',
          borderColor: 'border-sky-200',
          icon: UserCheck,
        },
        {
          key: 'seated',
          label: "Seated",
          count: stats.seated ?? 0,
          color: 'bg-teal-500',
          textColor: 'text-teal-700',
          bgColor: 'bg-teal-50',
          borderColor: 'border-teal-200',
          icon: Utensils,
        },
        {
          key: 'completed',
          label: "Completed",
          count: stats.completed,
          color: 'bg-emerald-500',
          textColor: 'text-emerald-700',
          bgColor: 'bg-emerald-50',
          borderColor: 'border-emerald-200',
          icon: CheckCircle2,
        },
        {
          key: 'cancelled',
          label: "Cancelled",
          count: stats.cancelled,
          color: 'bg-ink-400',
          textColor: 'text-ink-700',
          bgColor: 'bg-ink-50',
          borderColor: 'border-ink-200',
          icon: XCircle,
        },
        {
          key: 'rejected',
          label: 'Declined',
          count: stats.rejected ?? 0,
          color: 'bg-rose-500',
          textColor: 'text-rose-700',
          bgColor: 'bg-rose-50',
          borderColor: 'border-rose-200',
          icon: XCircle,
        },
        {
          key: 'noShow',
          label: "No-show",
          count: stats.noShow,
          color: 'bg-rose-500',
          textColor: 'text-rose-700',
          bgColor: 'bg-rose-50',
          borderColor: 'border-rose-200',
          icon: UserX,
        },
      ]
    : [];

  return (
    <div className="site-container app-content space-y-8">
      {/* Header & Controls */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Reservation statistics
          </h1>
          <p className="app-meta mt-2">
            Review reservation statuses and service performance for the selected date.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Calendar className="w-4 h-4 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              aria-label="Dining date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || today)}
              className="app-input pl-10"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedDate(today)}
            className={`site-button ${selectedDate === today ? 'site-button-primary' : 'site-button-secondary'}`}
            title="Show today’s statistics"
          >
            Today
          </button>

          <button
            onClick={() => fetchStats(false)}
            disabled={isRefreshing}
            className="site-button site-button-secondary site-button-icon"
            title="Refresh statistics"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading statistics…" className="py-24" />
      ) : !stats ? (
        <div className="app-panel text-center py-20">
          <p className="text-ink-500 text-sm">We couldn’t load statistics. Please try again.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Total reservations</p>
                <p className="app-stat-value text-ink-900 mt-1">{stats.total}</p>
                <p className="text-sm text-ink-500 mt-0.5">
                  {selectedDate ? `Date: ${selectedDate}` : "All dates"}
                </p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Completed reservations</p>
                <p className="app-stat-value text-emerald-600 mt-1">{stats.completed}</p>
                <p className="text-sm text-ink-500 mt-0.5">
                  {calcPercent(stats.completed)}% of reservations
                </p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">Cancellation rate</p>
                <p className="app-stat-value text-ink-700 mt-1">{stats.cancelled}</p>
                <p className="text-sm text-ink-500 mt-0.5">
                  {calcPercent(stats.cancelled)}% of reservations
                </p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="app-panel p-6 flex items-center justify-between">
              <div>
                <p className="app-label text-ink-500">No-show rate</p>
                <p className="app-stat-value text-rose-600 mt-1">{stats.noShow}</p>
                <p className="text-sm text-ink-500 mt-0.5">
                  {calcPercent(stats.noShow)}% of reservations
                </p>
              </div>
              <div className="w-12 h-12 shrink-0 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <UserX className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Visual Chart / Progress Bars Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Chart Bars (7 cols) */}
            <div className="app-panel lg:col-span-7 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-ink-100">
                <div className="flex flex-wrap items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-brand-600" />
                  <h3 className="app-section-title text-ink-900">
                    Reservations by status
                  </h3>
                </div>
                <span className="text-sm tabular-nums text-ink-500">
                  {stats.total} bookings
                </span>
              </div>

              {/* Stacked Percentage Bar */}
              <div className="space-y-2">
                <div className="text-sm font-semibold text-ink-600 flex justify-between">
                  <span>All statuses</span>
                  <span>100%</span>
                </div>
                <div className="w-full h-4 bg-ink-100 rounded-full overflow-hidden flex">
                  {statusItems.map((item) => {
                    const pct = calcPercent(item.count);
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={item.key}
                        className={`${item.color} h-full transition-colors duration-500`}
                        style={{ width: `${pct}%` }}
                        title={`${item.label}: ${item.count} (${pct}%)`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Detailed Progress Bars */}
              <div className="space-y-4 pt-2">
                {statusItems.map((item) => {
                  const Icon = item.icon;
                  const pct = calcPercent(item.count);
                  return (
                    <div key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`p-1 rounded-md ${item.bgColor} ${item.textColor}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-semibold text-ink-800">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span className="font-semibold text-ink-900">{item.count}</span>
                          <span className="text-ink-500">({pct}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-ink-100 rounded-full overflow-hidden">
                        <div
                          className={`${item.color} h-2 rounded-full transition-colors duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Structured Breakdown Table (5 cols) */}
            <div className="app-panel lg:col-span-5 p-6 sm:p-8 space-y-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-4 border-b border-ink-100">
                  <PieChart className="w-5 h-5 text-brand-600" />
                  <h3 className="app-section-title text-ink-900">Status breakdown</h3>
                </div>

                <div className="overflow-x-auto mt-4">
                  <table className="app-table w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-ink-100 text-ink-500 font-semibold text-sm">
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Count</th>
                        <th className="pb-2 text-right">Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-100 font-medium">
                      {statusItems.map((item) => (
                        <tr key={item.key} className="hover:bg-ink-50/50">
                          <td className="py-2.5 flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                            <span className="font-medium text-ink-700">{item.label}</span>
                          </td>
                          <td className="py-2.5 text-right tabular-nums font-semibold text-ink-900">
                            {item.count}
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-ink-500">
                            {calcPercent(item.count)}%
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t-2 border-ink-200 font-semibold text-ink-900">
                        <td className="py-3">Total</td>
                        <td className="py-3 text-right tabular-nums">{stats.total}</td>
                        <td className="py-3 text-right tabular-nums">100%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-4 border-t border-ink-100 text-sm text-ink-700 space-y-1">
                <span className="font-semibold text-brand-800 block">About these statistics</span>
                <p className="text-sm leading-relaxed text-ink-600">
                  Statistics reflect reservation records for the selected date. Refresh to see the latest totals.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
