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
  Filter,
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
          label: 'Chờ phê duyệt (REQUESTED)',
          count: stats.requested,
          color: 'bg-blue-500',
          textColor: 'text-blue-700',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          icon: Clock,
        },
        {
          key: 'confirmed',
          label: 'Đã xác nhận & xếp bàn (CONFIRMED)',
          count: stats.confirmed,
          color: 'bg-indigo-500',
          textColor: 'text-indigo-700',
          bgColor: 'bg-indigo-50',
          borderColor: 'border-indigo-200',
          icon: CheckCircle,
        },
        {
          key: 'checkedIn',
          label: 'Đã đến & Check-in (CHECKED_IN)',
          count: stats.checkedIn,
          color: 'bg-sky-500',
          textColor: 'text-sky-700',
          bgColor: 'bg-sky-50',
          borderColor: 'border-sky-200',
          icon: UserCheck,
        },
        {
          key: 'seated',
          label: 'Đang dùng bữa (SEATED)',
          count: stats.seated ?? 0,
          color: 'bg-teal-500',
          textColor: 'text-teal-700',
          bgColor: 'bg-teal-50',
          borderColor: 'border-teal-200',
          icon: Utensils,
        },
        {
          key: 'completed',
          label: 'Bữa ăn hoàn tất (COMPLETED)',
          count: stats.completed,
          color: 'bg-emerald-500',
          textColor: 'text-emerald-700',
          bgColor: 'bg-emerald-50',
          borderColor: 'border-emerald-200',
          icon: CheckCircle2,
        },
        {
          key: 'cancelled',
          label: 'Khách hủy đơn (CANCELLED)',
          count: stats.cancelled,
          color: 'bg-slate-400',
          textColor: 'text-slate-700',
          bgColor: 'bg-slate-50',
          borderColor: 'border-slate-200',
          icon: XCircle,
        },
        {
          key: 'noShow',
          label: 'Vắng mặt không đến (NO_SHOW)',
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
            Báo cáo thống kê
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Thống Kê Vận Hành Nhà Hàng
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Phân tích tỷ lệ phân bổ trạng thái đặt bàn, hiệu suất phục vụ theo ngày (GET /api/operations/stats/summary)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedDate('')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              !selectedDate
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            title="Xem toàn bộ lịch sử không lọc theo ngày"
          >
            Tất cả thời gian
          </button>

          <button
            onClick={() => fetchStats(false)}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
            title="Làm mới số liệu"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải dữ liệu thống kê..." className="py-24" />
      ) : !stats ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
          <p className="text-slate-500 text-sm">Không thể tải dữ liệu thống kê.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Tổng đặt bàn</p>
                <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.total}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {selectedDate ? `Ngày ${selectedDate}` : 'Toàn thời gian'}
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Thành công (Completed)</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{stats.completed}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {calcPercent(stats.completed)}% tổng lượt đặt
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Tỷ lệ hủy (Cancelled)</p>
                <h3 className="text-3xl font-extrabold text-slate-700 mt-1">{stats.cancelled}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {calcPercent(stats.cancelled)}% tổng lượt đặt
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Khách vắng mặt (No-show)</p>
                <h3 className="text-3xl font-extrabold text-rose-600 mt-1">{stats.noShow}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {calcPercent(stats.noShow)}% tổng lượt đặt
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <UserX className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Visual Chart / Progress Bars Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Chart Bars (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900 text-base">
                    Biểu đồ phân bổ trạng thái phục vụ
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  {stats.total} bookings
                </span>
              </div>

              {/* Stacked Percentage Bar */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 flex justify-between">
                  <span>Phổ tổng thể</span>
                  <span>100%</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex">
                  {statusItems.map((item) => {
                    const pct = calcPercent(item.count);
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={item.key}
                        className={`${item.color} h-full transition-all duration-500`}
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
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`p-1 rounded-md ${item.bgColor} ${item.textColor}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-semibold text-slate-800">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="font-bold text-slate-900">{item.count}</span>
                          <span className="text-slate-400">({pct}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`${item.color} h-2 rounded-full transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Structured Breakdown Table (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <PieChart className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-base">Bảng Tổng Hợp Chi Tiết</h3>
                </div>

                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                        <th className="pb-2">Trạng thái</th>
                        <th className="pb-2 text-right">Số lượng</th>
                        <th className="pb-2 text-right">Tỷ lệ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {statusItems.map((item) => (
                        <tr key={item.key} className="hover:bg-slate-50/50">
                          <td className="py-2.5 flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                            <span className="font-medium text-slate-700">{item.key.toUpperCase()}</span>
                          </td>
                          <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                            {item.count}
                          </td>
                          <td className="py-2.5 text-right font-mono text-slate-500">
                            {calcPercent(item.count)}%
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t-2 border-slate-200 font-bold text-slate-900">
                        <td className="py-3">TỔNG CỘNG</td>
                        <td className="py-3 text-right font-mono">{stats.total}</td>
                        <td className="py-3 text-right font-mono">100%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-blue-800 block">Đặc tả Microservices V2:</span>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Số liệu thống kê được tổng hợp bất đồng bộ từ các sự kiện <code>booking.state-changed.v1</code>{' '}
                  của Operations Service qua RabbitMQ, đảm bảo tính nhất quán dữ liệu cao.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
