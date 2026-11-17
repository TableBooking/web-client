import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import type { StatsSummary, Table } from '../../types';
import {
  Calendar,
  RotateCw,
  Users,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Báo cáo tổng quan
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Dashboard Vận Hành Nhà Hàng
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Thống kê tiến độ phục vụ, tỷ lệ bàn và phân bổ trạng thái theo ngày
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <button
            onClick={() => fetchDashboardData(false)}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
            title="Làm mới thống kê"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải dữ liệu dashboard..." className="py-24" />
      ) : !stats ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
          <p className="text-slate-500 text-sm">Không thể tải dữ liệu thống kê cho ngày này.</p>
        </div>
      ) : (
        <>
          {/* Top Quick Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Tổng đặt bàn</p>
                <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.total}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Ngày {date}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Đã xác nhận</p>
                <h3 className="text-3xl font-extrabold text-blue-600 mt-1">{stats.confirmed}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Đã phân bàn thành công</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Đang phục vụ (Check-in)</p>
                <h3 className="text-3xl font-extrabold text-sky-600 mt-1">{stats.checkedIn}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Khách đã có mặt</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Hoàn tất phục vụ</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{stats.completed}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Bữa ăn kết thúc</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Status breakdown progress bars */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">Phân bổ theo trạng thái</h3>
                <span className="text-xs font-mono text-slate-400">Total: {stats.total} bookings</span>
              </div>

              <div className="space-y-4 text-xs font-semibold">
                {/* Requested */}
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5 text-blue-600">
                      <Clock className="w-3.5 h-3.5" /> Chờ duyệt (REQUESTED)
                    </span>
                    <span>{stats.requested}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-blue-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${stats.total ? (stats.requested / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Confirmed */}
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5 text-indigo-600">
                      <CheckCircle className="w-3.5 h-3.5" /> Đã xác nhận (CONFIRMED)
                    </span>
                    <span>{stats.confirmed}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${stats.total ? (stats.confirmed / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Checked in */}
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5 text-sky-600">
                      <UserCheck className="w-3.5 h-3.5" /> Đã check-in (CHECKED_IN)
                    </span>
                    <span>{stats.checkedIn}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-sky-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${stats.total ? (stats.checkedIn / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Completed */}
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5 text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Hoàn tất (COMPLETED)
                    </span>
                    <span>{stats.completed}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${stats.total ? (stats.completed / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Cancelled */}
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <XCircle className="w-3.5 h-3.5" /> Đã hủy (CANCELLED)
                    </span>
                    <span>{stats.cancelled}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-slate-400 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${stats.total ? (stats.cancelled / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* No Show */}
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5 text-stone-500">
                      <UserX className="w-3.5 h-3.5" /> Vắng mặt (NO_SHOW)
                    </span>
                    <span>{stats.noShow}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-stone-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${stats.total ? (stats.noShow / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Restaurant capacity overview */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 text-blue-600" />
                  Hạ tầng & Năng lực phục vụ
                </h3>

                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100">
                    <p className="text-slate-500">Tổng số bàn đang hoạt động</p>
                    <p className="text-2xl font-extrabold text-blue-900 mt-0.5">
                      {activeTables} / {totalTables} bàn
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-slate-500">Tổng sức chứa tối đa</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                      {totalCapacity} khách cùng ca
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100">
                <Link
                  to="/staff/reservations"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition"
                >
                  Đến bảng điều phối
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/manager/tables"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition"
                >
                  Quản lý bàn & khu vực
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
