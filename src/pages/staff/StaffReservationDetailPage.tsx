import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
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
  Calendar,
  Clock,
  Users,
  Utensils,
  CheckCircle,
  XCircle,
  AlertOctagon,
  RotateCw,
  ShieldCheck,
  MapPin,
  Check,
} from 'lucide-react';

export const StaffReservationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Transition Action state
  const [actionModal, setActionModal] = useState<TransitionAction | null>(null);
  const [selectedTableId, setSelectedTableId] = useState('');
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
      toast.error(err.message || 'Không thể tải chi tiết đặt bàn.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDetails(true);
  }, [id]);

  const openAction = (action: TransitionAction) => {
    setActionModal(action);
    setConflictError(null);
    setActionReason('');
    if (action === 'confirm' && reservation) {
      const suitable = tables.filter(
        (t) => t.active && t.capacity >= reservation.partySize
      );
      setSelectedTableId(suitable[0]?.id || '');
    } else {
      setSelectedTableId('');
    }
  };

  const handleExecuteAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservation || !actionModal) return;

    if (actionModal === 'confirm' && !selectedTableId) {
      toast.warning('Vui lòng chọn bàn phù hợp.');
      return;
    }
    if ((actionModal === 'reject' || actionModal === 'cancel') && !actionReason.trim()) {
      toast.warning('Vui lòng nhập lý do bắt buộc.');
      return;
    }

    setIsSubmitting(true);
    setConflictError(null);
    try {
      await operationsApi.executeAction(reservation.bookingId, actionModal, {
        expectedVersion: reservation.version,
        tableId: actionModal === 'confirm' ? selectedTableId : undefined,
        reason: actionReason.trim() || undefined,
      });

      toast.success(`Thao tác ${actionModal.toUpperCase()} thành công!`);
      setActionModal(null);
      fetchDetails(false);
    } catch (err: any) {
      const msg = err.message || '';
      if (err.code === 'VERSION_CONFLICT' || msg.includes('Stale aggregateVersion')) {
        setConflictError('Xung đột phiên bản (409): Đơn vừa được cập nhật bởi thao tác khác. Đang làm mới dữ liệu...');
        fetchDetails(false);
      } else if (err.code === 'TABLE_CONFLICT' || msg.includes('Table already allocated')) {
        setConflictError('Bàn đã được cấp cho khách khác trong cùng ca (409 TABLE_CONFLICT).');
      } else {
        setConflictError(msg || 'Thao tác thất bại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Đang tải thông tin đặt bàn..." className="py-24" />;
  }

  if (!reservation) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <h2 className="text-xl font-bold text-slate-900">Không tìm thấy đơn đặt bàn</h2>
        <p className="text-sm text-slate-500 mt-2">Đơn đặt bàn này không tồn tại hoặc đã bị xóa.</p>
        <Link
          to="/staff/reservations"
          className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Về danh sách điều phối
        </Link>
      </div>
    );
  }

  const getAreaName = (areaId: string) => {
    return areas.find((a) => a.id === areaId)?.name || areaId;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to="/staff/reservations"
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">
                Mã: {reservation.bookingId}
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                v{reservation.version}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Chi Tiết Điều Phối Bàn
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchDetails(false)}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition shadow-xs"
            title="Làm mới trạng thái"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Info Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: Status & Actions */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Trạng thái phục vụ
            </span>
            <StateBadge state={reservation.state} size="md" />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Ca phục vụ:</span>
              <span className="font-bold text-slate-900">{reservation.slotId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Số lượng khách:</span>
              <span className="font-bold text-slate-900">{reservation.partySize} người</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Bàn được cấp:</span>
              <span className="font-mono font-bold text-blue-700">
                {reservation.tableId || 'Chưa gán bàn'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Phiên bản sự kiện:</span>
              <span className="font-mono font-bold text-slate-700">v{reservation.version}</span>
            </div>
          </div>

          {/* Action Buttons based on State Machine */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Thao tác chuyển trạng thái
            </span>

            {reservation.state === 'REQUESTED' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => openAction('confirm')}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition"
                >
                  Duyệt bàn
                </button>
                <button
                  onClick={() => openAction('reject')}
                  className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition"
                >
                  Từ chối
                </button>
              </div>
            )}

            {reservation.state === 'CONFIRMED' && (
              <div className="space-y-2">
                <button
                  onClick={() => openAction('check-in')}
                  className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition"
                >
                  Khách đến (Check-in)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => openAction('no-show')}
                    className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                  >
                    Vắng mặt
                  </button>
                  <button
                    onClick={() => openAction('cancel')}
                    className="py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition"
                  >
                    Hủy đơn
                  </button>
                </div>
              </div>
            )}

            {reservation.state === 'CHECKED_IN' && (
              <button
                onClick={() => openAction('seat')}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition"
              >
                Dẫn vào bàn (Xếp chỗ)
              </button>
            )}

            {reservation.state === 'SEATED' && (
              <button
                onClick={() => openAction('complete')}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition"
              >
                Hoàn tất bữa ăn
              </button>
            )}

            {['COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW'].includes(reservation.state) && (
              <p className="text-xs text-slate-400 italic text-center py-2">
                Đơn đã ở trạng thái kết thúc ({reservation.state}).
              </p>
            )}
          </div>
        </div>

        {/* Middle Card: Customer Information */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block pb-3 border-b border-slate-100">
            Thông tin thực khách
          </span>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Mã khách hàng:</span>
              <span className="font-mono text-slate-800 break-all">{reservation.customerId}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Email liên hệ:</span>
              <span className="font-semibold text-slate-900">{reservation.email || '—'}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Số điện thoại:</span>
              <span className="font-semibold text-slate-900">{reservation.contactPhone || '—'}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Ghi chú từ khách:</span>
              <p className="text-slate-600 italic mt-0.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                {reservation.note || 'Không có ghi chú thêm.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Card: Allocated Table Detail */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block pb-3 border-b border-slate-100">
            Thông tin Bàn phân bổ
          </span>

          {reservation.tableId ? (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-center">
                <span className="text-xs text-blue-700 font-semibold block">Mã bàn ăn</span>
                <span className="text-3xl font-mono font-black text-blue-900 mt-1 block">
                  {reservation.tableId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Sức chứa bàn:</span>
                <span className="font-bold text-slate-800">
                  {tables.find((t) => t.id === reservation.tableId)?.capacity || '—'} người
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Khu vực:</span>
                <span className="font-bold text-slate-800">
                  {getAreaName(tables.find((t) => t.id === reservation.tableId)?.areaId || '')}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs space-y-2">
              <Utensils className="w-8 h-8 mx-auto text-slate-300" />
              <p>Chưa gán bàn cho đơn này.</p>
              {reservation.state === 'REQUESTED' && (
                <button
                  onClick={() => openAction('confirm')}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition"
                >
                  Chọn bàn & duyệt ngay
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tracking Timeline Section */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Vết sự kiện kiểm toán
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5">
            Lịch Trình Sự Kiện (Tracking Timeline)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Dữ liệu append-only đồng bộ qua RabbitMQ từ Tracking Service
          </p>
        </div>

        <TimelineView timeline={timeline} />
      </div>

      {/* Action Modal */}
      <Modal
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={`Thao tác Lễ tân: ${actionModal?.toUpperCase()}`}
        description={`Chuyển trạng thái đơn ${reservation.bookingId.slice(0, 8)} (v${reservation.version})`}
      >
        <form onSubmit={handleExecuteAction} className="space-y-4 text-xs text-slate-700">
          {conflictError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{conflictError}</div>
            </div>
          )}

          {actionModal === 'confirm' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Chọn bàn phục vụ (Sức chứa $\ge$ {reservation.partySize} người)
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {tables
                  .filter((t) => t.active)
                  .map((t) => {
                    const isSuitable = t.capacity >= reservation.partySize;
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
                            ? 'bg-white border-slate-200 hover:border-slate-300'
                            : 'bg-slate-100 border-slate-200 opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <div className="font-mono font-bold text-xs text-slate-900">{t.id}</div>
                          <div className="text-[10px] text-slate-500">{t.capacity} chỗ • {getAreaName(t.areaId)}</div>
                        </div>
                        {selectedTableId === t.id && <Check className="w-4 h-4 text-blue-600" />}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {(actionModal === 'reject' || actionModal === 'cancel' || actionModal === 'no-show') && (
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Lý do thực hiện ({actionModal === 'no-show' ? 'Tùy chọn' : 'Bắt buộc'})
              </label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Nhập lý do chuyển trạng thái..."
                required={actionModal === 'reject' || actionModal === 'cancel'}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActionModal(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
