import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { trackingApi } from '../../api/tracking';
import { toast } from '../../stores/toastStore';
import { StateBadge, STATE_CONFIG } from '../../components/ui/StateBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { TimelineView } from '../../components/ui/TimelineView';
import { Pagination } from '../../components/ui/Pagination';
import type {
  Reservation,
  Table,
  Area,
  BookingState,
  TransitionAction,
  Timeline,
  PageMeta,
} from '../../types';
import {
  Calendar,
  Clock,
  Users,
  Utensils,
  CheckCircle,
  XCircle,
  UserCheck,
  AlertOctagon,
  Eye,
  RotateCw,
  Search,
  Filter,
  ShieldAlert,
  ArrowRight,
  ClipboardList,
  LayoutGrid,
  List,
  Check,
  MapPin,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const ReservationsPage: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState<string>(today);
  const [slotFilter, setSlotFilter] = useState<string>('lunch');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [page, setPage] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'list' | 'floorplan'>('list');

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [meta, setMeta] = useState<PageMeta>({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 1,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Action Modal State
  const [activeReservation, setActiveReservation] = useState<Reservation | null>(null);
  const [currentAction, setCurrentAction] = useState<TransitionAction | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [actionReason, setActionReason] = useState<string>('');
  const [isSubmittingAction, setIsSubmittingAction] = useState<boolean>(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  // Timeline Preview Modal
  const [timelineReservation, setTimelineReservation] = useState<Reservation | null>(null);
  const [activeTimeline, setActiveTimeline] = useState<Timeline | null>(null);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState<boolean>(false);

  const fetchTablesAndAreas = async () => {
    try {
      const [tData, aData] = await Promise.all([
        operationsApi.getTables(),
        operationsApi.getAreas().catch(() => []),
      ]);
      setTables(tData);
      setAreas(aData);
    } catch {
      // Ignore
    }
  };

  const fetchReservations = async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    setIsRefreshing(true);
    try {
      const slotParam =
        slotFilter === 'all'
          ? undefined
          : `${date}-${slotFilter}`;

      const res = await operationsApi.getReservations({
        date: date || undefined,
        slotId: slotParam,
        state: stateFilter === 'all' ? undefined : (stateFilter as BookingState),
        page,
        limit: 25,
      });

      setReservations(res.data);
      setMeta(res.meta);
    } catch {
      setReservations([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTablesAndAreas();
  }, []);

  useEffect(() => {
    fetchReservations(true);
  }, [date, slotFilter, stateFilter, page]);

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

    // Pre-select suitable table if action is confirm
    if (action === 'confirm') {
      // Identify tables already allocated for this slot
      const allocatedTableIds = reservations
        .filter(
          (item) =>
            item.slotId === r.slotId &&
            item.tableId &&
            item.bookingId !== r.bookingId &&
            ['CONFIRMED', 'CHECKED_IN', 'SEATED'].includes(item.state)
        )
        .map((item) => item.tableId);

      const suitableTables = tables.filter(
        (t) =>
          t.active &&
          t.capacity >= r.partySize &&
          !allocatedTableIds.includes(t.id)
      );

      setSelectedTableId(suitableTables[0]?.id || '');
    } else {
      setSelectedTableId('');
    }
  };

  // Submit transition action
  const handleExecuteAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReservation || !currentAction) return;

    if (currentAction === 'confirm' && !selectedTableId) {
      toast.warning('Vui lòng chọn bàn phục vụ phù hợp');
      return;
    }

    if (
      (currentAction === 'reject' || currentAction === 'cancel') &&
      !actionReason.trim()
    ) {
      toast.warning('Vui lòng nhập lý do bắt buộc');
      return;
    }

    setIsSubmittingAction(true);
    setConflictError(null);

    try {
      await operationsApi.executeAction(activeReservation.bookingId, currentAction, {
        expectedVersion: activeReservation.version,
        tableId: currentAction === 'confirm' ? selectedTableId : undefined,
        reason: actionReason.trim() || undefined,
      });

      toast.success(
        `Thao tác ${currentAction.toUpperCase()} thành công trên đơn ${activeReservation.bookingId.slice(0, 8)}`
      );

      setActiveReservation(null);
      setCurrentAction(null);
      fetchReservations(false);
    } catch (err: any) {
      const msg = err.message || '';
      if (err.code === 'VERSION_CONFLICT' || msg.includes('Stale aggregateVersion') || msg.includes('VERSION_CONFLICT')) {
        setConflictError(
          'Xung đột phiên bản (409 VERSION_CONFLICT): Đơn này vừa được cập nhật bởi thao tác khác. Đang tải lại dữ liệu...'
        );
        fetchReservations(false);
      } else if (err.code === 'TABLE_CONFLICT' || msg.includes('Table already allocated') || msg.includes('TABLE_CONFLICT')) {
        setConflictError(
          'Bàn đã được phân cho đơn khác trong cùng ca (409 TABLE_CONFLICT). Vui lòng chọn bàn khác.'
        );
      } else {
        setConflictError(msg || 'Thao tác thất bại.');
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

  // Helper to get area name
  const getAreaName = (areaId: string) => {
    return areas.find((a) => a.id === areaId)?.name || areaId;
  };

  // Check table status in currently active slot
  const currentSlotId = `${date}-${slotFilter === 'all' ? 'lunch' : slotFilter}`;
  const getTableOccupancy = (tableId: string) => {
    return reservations.find(
      (r) =>
        r.tableId === tableId &&
        ['CONFIRMED', 'CHECKED_IN', 'SEATED'].includes(r.state)
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Metrics Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            Điều Phối Vận Hành Lễ Tân
          </span>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">
            Bảng Quản Lý Chỗ Ngồi & Bàn
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Theo dõi vòng đời State Machine, gán bàn không trùng lặp (Anti-Double Booking) và kiểm tra Audit Trail
          </p>
        </div>

        {/* View Switcher & Refresh */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          {/* Switch View Mode */}
          <div className="bg-gray-100 p-1 rounded-xl flex items-center border border-gray-200">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Danh Sách
            </button>
            <button
              onClick={() => setViewMode('floorplan')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'floorplan'
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Sơ Đồ Bàn
            </button>
          </div>

          <button
            onClick={() => fetchReservations(false)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold shadow-2xs transition"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* SevenRooms / Toast Tables Style Operational Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
            Tổng đơn ca
          </span>
          <span className="text-2xl font-black text-gray-900 mt-1 block">
            {stats.total}
          </span>
        </div>

        <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block flex items-center justify-between">
            <span>Cần duyệt</span>
            {stats.requested > 0 && (
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
            )}
          </span>
          <span className="text-2xl font-black text-blue-900 mt-1 block">
            {stats.requested}
          </span>
        </div>

        <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">
            Đã xác nhận
          </span>
          <span className="text-2xl font-black text-blue-900 mt-1 block">
            {stats.confirmed}
          </span>
        </div>

        <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
            Đã Check-in
          </span>
          <span className="text-2xl font-black text-purple-900 mt-1 block">
            {stats.checkedIn}
          </span>
        </div>

        <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
            Đang phục vụ
          </span>
          <span className="text-2xl font-black text-emerald-900 mt-1 block">
            {stats.seated}
          </span>
        </div>

        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
            Hoàn tất
          </span>
          <span className="text-2xl font-black text-gray-700 mt-1 block">
            {stats.completed}
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
            1. Ngày phục vụ
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50/50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
            2. Ca phục vụ
          </label>
          <select
            value={slotFilter}
            onChange={(e) => {
              setSlotFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="lunch">Ca trưa (lunch: 11:30 – 13:00)</option>
            <option value="dinner">Ca tối (dinner: 18:00 – 19:30)</option>
            <option value="all">Tất cả các ca</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
            3. Lọc theo trạng thái
          </label>
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="REQUESTED">Chờ duyệt (REQUESTED)</option>
            <option value="CONFIRMED">Đã xác nhận (CONFIRMED)</option>
            <option value="CHECKED_IN">Đã check-in (CHECKED_IN)</option>
            <option value="SEATED">Đang dùng bữa (SEATED)</option>
            <option value="COMPLETED">Hoàn tất (COMPLETED)</option>
            <option value="CANCELLED">Đã hủy (CANCELLED)</option>
            <option value="REJECTED">Từ chối (REJECTED)</option>
            <option value="NO_SHOW">Vắng mặt (NO_SHOW)</option>
          </select>
        </div>
      </div>

      {/* VIEW 1: Visual Floor Plan Mode (Sơ đồ Bàn trực quan) */}
      {viewMode === 'floorplan' && (
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Sơ Đồ Mặt Bằng Bàn Ăn ({slotFilter === 'dinner' ? 'Ca Tối' : 'Ca Trưa'} • {date})
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Màu sắc phản ánh tình trạng đặt chỗ thực tế trong ca đang chọn
              </p>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-emerald-500" />
                <span>Bàn trống</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-blue-500" />
                <span>Đã duyệt (CONFIRMED)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-purple-500" />
                <span>Khách đã đến (CHECKED_IN)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-500" />
                <span>Đang ngồi (SEATED)</span>
              </span>
            </div>
          </div>

          {/* Table Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {tables.map((table) => {
              const occ = getTableOccupancy(table.id);
              let statusBg = 'bg-emerald-50 border-emerald-300 text-emerald-950';
              let badgeColor = 'bg-emerald-600 text-white';
              let statusText = 'Bàn Trống';

              if (occ) {
                if (occ.state === 'CONFIRMED') {
                  statusBg = 'bg-blue-50 border-blue-300 text-blue-950';
                  badgeColor = 'bg-blue-600 text-white';
                  statusText = 'Đã Xác Nhận';
                } else if (occ.state === 'CHECKED_IN') {
                  statusBg = 'bg-purple-50 border-purple-300 text-purple-950';
                  badgeColor = 'bg-purple-600 text-white';
                  statusText = 'Đã Check-in';
                } else if (occ.state === 'SEATED') {
                  statusBg = 'bg-amber-50 border-amber-300 text-amber-950';
                  badgeColor = 'bg-amber-600 text-white';
                  statusText = 'Đang Phục Vụ';
                }
              }

              return (
                <div
                  key={table.id}
                  className={`p-4 rounded-2xl border-2 transition relative flex flex-col justify-between ${statusBg}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-black text-gray-900">
                        {table.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
                        {statusText}
                      </span>
                    </div>

                    <div className="text-xs space-y-1">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Users className="w-3.5 h-3.5" />
                        <span>Sức chứa: <strong>{table.capacity} khách</strong></span>
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Khu: {getAreaName(table.area || table.areaId || '')}
                      </div>
                    </div>
                  </div>

                  {occ ? (
                    <div className="mt-3 pt-3 border-t border-gray-200/60 text-[11px]">
                      <div className="font-bold text-gray-900 truncate">
                        Đơn: {occ.bookingId.slice(0, 8)}... ({occ.partySize} khách)
                      </div>
                      <div className="text-gray-500 truncate">
                        {occ.contactPhone || occ.email}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 pt-3 border-t border-gray-200/60 text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Sẵn sàng gán đơn
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: Traditional List Mode (Danh sách điều phối chi tiết) */}
      {viewMode === 'list' && (
        <>
          {isLoading ? (
            <LoadingSpinner size="lg" label="Đang tải danh sách điều phối..." className="py-20" />
          ) : reservations.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Không có đơn đặt bàn nào phù hợp"
              description={`Không tìm thấy đơn nào cho ngày ${date} với bộ lọc hiện tại.`}
            />
          ) : (
            <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="bg-gray-50/80 border-b border-gray-100 text-[11px] uppercase tracking-wider font-bold text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Mã đơn & Phiên bản</th>
                      <th className="px-5 py-3.5">Thời gian & Số người</th>
                      <th className="px-5 py-3.5">Trạng thái</th>
                      <th className="px-5 py-3.5">Bàn gán</th>
                      <th className="px-5 py-3.5">Ghi chú</th>
                      <th className="px-5 py-3.5 text-right">Thao tác State Machine</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {reservations.map((r) => {
                      return (
                        <tr key={r.bookingId} className="hover:bg-blue-50/40 transition">
                          {/* Booking ID & Version */}
                          <td className="px-5 py-3.5">
                            <div className="font-mono font-bold text-gray-900">
                              {r.bookingId.slice(0, 8)}...
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              Version: <span className="font-bold text-blue-600">v{r.version}</span>
                            </div>
                          </td>

                          {/* Slot & Party size */}
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-gray-900">{r.slotId}</div>
                            <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                              <Users className="w-3 h-3 text-gray-400" />
                              <span>{r.partySize} khách</span>
                              {r.contactPhone && (
                                <span className="text-gray-400">• SĐT: {r.contactPhone}</span>
                              )}
                            </div>
                          </td>

                          {/* State Badge */}
                          <td className="px-5 py-3.5">
                            <StateBadge state={r.state} size="sm" />
                          </td>

                          {/* Table Allocation */}
                          <td className="px-5 py-3.5">
                            {r.tableId ? (
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-900 text-white">
                                {r.tableId}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-[11px] italic">Chưa gán</span>
                            )}
                          </td>

                          {/* Note */}
                          <td className="px-5 py-3.5 max-w-xs">
                            <p className="text-[11px] text-gray-600 truncate">
                              {r.note || <span className="text-gray-300">—</span>}
                            </p>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* 1. Confirm: REQUESTED -> CONFIRMED */}
                              {r.state === 'REQUESTED' && (
                                <>
                                  <button
                                    onClick={() => openActionModal(r, 'confirm')}
                                    className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] transition shadow-2xs"
                                  >
                                    Duyệt bàn
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'reject')}
                                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] transition"
                                  >
                                    Từ chối
                                  </button>
                                </>
                              )}

                              {/* 2. Check-in: CONFIRMED -> CHECKED_IN */}
                              {r.state === 'CONFIRMED' && (
                                <>
                                  <button
                                    onClick={() => openActionModal(r, 'check-in')}
                                    className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] transition shadow-2xs"
                                  >
                                    Check-in
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'no-show')}
                                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition"
                                  >
                                    No-show
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'cancel')}
                                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] transition"
                                  >
                                    Hủy
                                  </button>
                                </>
                              )}

                              {/* 3. Seat: CHECKED_IN -> SEATED */}
                              {r.state === 'CHECKED_IN' && (
                                <button
                                  onClick={() => openActionModal(r, 'seat')}
                                  className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] transition shadow-2xs"
                                >
                                  Xếp bàn
                                </button>
                              )}

                              {/* 4. Complete: SEATED -> COMPLETED */}
                              {r.state === 'SEATED' && (
                                <button
                                  onClick={() => openActionModal(r, 'complete')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition shadow-2xs"
                                >
                                  Hoàn tất
                                </button>
                              )}

                              {/* Direct Detail Link */}
                              <Link
                                to={`/staff/reservations/${r.bookingId}`}
                                className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                                title="Chi tiết đặt chỗ & Lịch trình"
                              >
                                <ArrowRight className="w-4 h-4" />
                              </Link>

                              {/* Timeline Modal Preview */}
                              <button
                                onClick={() => handleViewTimeline(r)}
                                className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                                title="Xem vết sự kiện Timeline"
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
              </div>

              {meta.totalPages > 1 && (
                <div className="p-4 border-t border-gray-100">
                  <Pagination
                    meta={meta}
                    onPageChange={(p) => setPage(p)}
                  />
                </div>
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
        title={`Thao tác nghiệp vụ: ${currentAction?.toUpperCase()}`}
        description={`Chuyển trạng thái đơn ${activeReservation?.bookingId.slice(0, 8)} (v${activeReservation?.version})`}
      >
        <form onSubmit={handleExecuteAction} className="space-y-4 text-xs text-gray-700">
          {/* Conflict Error Notice if raised */}
          {conflictError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5 animate-in shake">
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{conflictError}</div>
            </div>
          )}

          {/* Action Confirm Table Selection */}
          {currentAction === 'confirm' && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider">
                Chọn bàn phục vụ (Sức chứa $\ge$ {activeReservation?.partySize} người)
              </label>

              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {tables
                  .filter((t) => t.active)
                  .map((t) => {
                    const isSuitable = t.capacity >= (activeReservation?.partySize || 1);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={!isSuitable}
                        onClick={() => setSelectedTableId(t.id)}
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                          selectedTableId === t.id
                            ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500/20'
                            : isSuitable
                            ? 'bg-white border-gray-200 hover:border-gray-300'
                            : 'bg-gray-100 border-gray-200 opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <div className="font-mono font-bold text-xs text-gray-900">
                            {t.id}
                          </div>
                          <div className="text-[10px] text-gray-500">
                            {t.capacity} chỗ • {getAreaName(t.area || t.areaId || '')}
                          </div>
                        </div>
                        {selectedTableId === t.id && (
                          <Check className="w-4 h-4 text-blue-600" />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Reason Input for Reject / Cancel */}
          {(currentAction === 'reject' || currentAction === 'cancel' || currentAction === 'no-show') && (
            <div>
              <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider mb-1.5">
                Lý do thực hiện ({currentAction === 'no-show' ? 'Tùy chọn' : 'Bắt buộc'})
              </label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="VD: Khách không liên lạc được, nhà hàng kín chỗ đột xuất..."
                required={currentAction === 'reject' || currentAction === 'cancel'}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveReservation(null);
                setCurrentAction(null);
              }}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmittingAction}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmittingAction ? (
                <>
                  <LoadingSpinner size="sm" />
                  Đang xử lý...
                </>
              ) : (
                'Xác nhận thao tác'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Timeline Modal Preview */}
      <Modal
        isOpen={Boolean(timelineReservation)}
        onClose={() => setTimelineReservation(null)}
        title={`Vết Sự Kiện Timeline — Đơn ${timelineReservation?.bookingId.slice(0, 8)}`}
        description="Lịch trình chuyển đổi trạng thái append-only từ Tracking Service"
        maxWidth="lg"
      >
        {isLoadingTimeline ? (
          <LoadingSpinner size="md" label="Đang tải sự kiện timeline..." className="py-12" />
        ) : (
          <div className="space-y-4">
            <TimelineView timeline={activeTimeline} />
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setTimelineReservation(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
