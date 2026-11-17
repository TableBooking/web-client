import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingApi } from '../../api/booking';
import { trackingApi } from '../../api/tracking';
import { toast } from '../../stores/toastStore';
import { StateBadge } from '../../components/ui/StateBadge';
import { TimelineView } from '../../components/ui/TimelineView';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { generateIcsFile, getGoogleCalendarUrl } from '../../utils/calendar';
import type { Booking, Timeline, CancellationCommand } from '../../types';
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
  QrCode,
} from 'lucide-react';

export const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Cancellation Modal & Command Tracking
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [activeCommand, setActiveCommand] = useState<CancellationCommand | null>(null);

  const fetchDetails = async (showLoading = false) => {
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
      toast.error(err.message || 'Không tìm thấy thông tin đặt bàn');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDetails(true);

    // Auto-poll every 5 seconds for live status updates
    const interval = setInterval(() => {
      fetchDetails(false);
    }, 5000);

    return () => clearInterval(interval);
  }, [id]);

  const handleRequestCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    if (!cancelReason.trim()) {
      toast.warning('Vui lòng nhập lý do hủy đặt bàn.');
      return;
    }

    setIsCancelling(true);
    try {
      const receipt = await bookingApi.requestCancellation(id, cancelReason);
      toast.info('Lệnh hủy đã được gửi vào hàng đợi (202 PENDING)...');
      setIsCancelModalOpen(false);

      // Poll command result
      let attempts = 0;
      const pollCmd = setInterval(async () => {
        attempts++;
        try {
          const cmd = await bookingApi.getCommandStatus(receipt.commandId);
          setActiveCommand(cmd);

          if (cmd.status === 'ACCEPTED') {
            clearInterval(pollCmd);
            toast.success('Yêu cầu hủy đặt bàn đã được CHẤP THUẬN!');
            fetchDetails(false);
          } else if (cmd.status === 'REJECTED') {
            clearInterval(pollCmd);
            toast.error(
              `Yêu cầu hủy bị TỪ CHỐI: ${cmd.reason || 'Không đủ điều kiện hủy (quá hạn 120 phút)'}`
            );
            fetchDetails(false);
          } else if (attempts >= 12) {
            clearInterval(pollCmd);
          }
        } catch {
          if (attempts >= 12) clearInterval(pollCmd);
        }
      }, 500);
    } catch (err: any) {
      toast.error(err.message || 'Không thể gửi yêu cầu hủy.');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Đang tải chi tiết đặt bàn..." className="py-24" />;
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <h2 className="text-xl font-bold text-slate-900">Không tìm thấy thông tin đặt bàn</h2>
        <p className="text-sm text-slate-500 mt-2">
          Đặt bàn không tồn tại hoặc bạn không có quyền xem thông tin này.
        </p>
        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-sm shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Về danh sách của tôi
        </Link>
      </div>
    );
  }

  const canCancel =
    booking.state === 'REQUESTED' || booking.state === 'CONFIRMED';

  const [dateStr, slotType] = booking.slotId.split('-');
  const isDinner = slotType === 'dinner';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Navigation & Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to="/bookings"
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition bg-white"
            title="Quay lại danh sách"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">
                Mã: {booking.bookingId}
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                v{booking.version}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
              Vé Đặt Chỗ Ẩm Thực
            </h1>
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
            })}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-blue-50/50 hover:border-blue-200 text-slate-700 text-xs font-bold transition shadow-xs"
            title="Thêm vào Google Calendar"
          >
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            Lịch Google
          </a>

          {/* Download .ICS file */}
          <button
            onClick={() =>
              generateIcsFile({
                bookingId: booking.bookingId,
                slotId: booking.slotId,
                partySize: booking.partySize,
                tableId: booking.tableId,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-blue-50/50 hover:border-blue-200 text-slate-700 text-xs font-bold transition shadow-xs"
            title="Tải file lịch .ics cho Apple Calendar / Outlook"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            Tải file .ics
          </button>

          {/* Refresh button */}
          <button
            onClick={() => fetchDetails(false)}
            disabled={isRefreshing}
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
            title="Làm mới trạng thái"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          {/* Request Cancel Button */}
          {canCancel && (
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold transition shadow-xs"
            >
              <XCircle className="w-3.5 h-3.5" />
              Yêu cầu hủy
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
              : 'bg-blue-50 border-blue-200 text-blue-900'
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
              <p className="font-bold text-sm">
                Lệnh hủy ({activeCommand.commandId.slice(0, 8)}...):{' '}
                <span className="uppercase">{activeCommand.status}</span>
              </p>
              {activeCommand.reason && (
                <p className="text-xs mt-0.5 opacity-90">{activeCommand.reason}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Minimalist & Luminous Dining Pass Ticket */}
      <div className="bg-white rounded-3xl border border-blue-100 shadow-md overflow-hidden">
        {/* Ticket Top Ribbon: Fresh Blue Gradient */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-blue-100 font-bold block">
              GourmetTable Official Dining Pass
            </span>
            <h2 className="text-2xl font-black tracking-tight text-white mt-1">
              GourmetTable Restaurant Đà Nẵng
            </h2>
            <div className="flex items-center gap-2 text-xs text-blue-100 mt-1">
              <MapPin className="w-3.5 h-3.5 text-blue-200" />
              <span>Bạch Đằng, Hải Châu, Đà Nẵng • 0236 888 999</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-blue-100 font-mono block uppercase">Trạng thái hiện tại</span>
            <div className="mt-1">
              <StateBadge state={booking.state} size="lg" />
            </div>
          </div>
        </div>

        {/* Ticket Details Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-slate-700 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {/* Col 1: Date & Time */}
          <div className="space-y-1.5 pt-4 md:pt-0">
            <span className="text-slate-400 block text-[11px] uppercase font-bold tracking-wider">
              Thời gian
            </span>
            <div className="text-base font-extrabold text-slate-900">
              {dateStr}
            </div>
            <div className="text-xs font-bold text-blue-700 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{isDinner ? 'Ca Tối (18:00 - 19:30)' : 'Ca Trưa (11:30 - 13:00)'}</span>
            </div>
          </div>

          {/* Col 2: Party & Table */}
          <div className="space-y-1.5 pt-4 md:pt-0 md:pl-6">
            <span className="text-slate-400 block text-[11px] uppercase font-bold tracking-wider">
              Số khách & Bàn
            </span>
            <div className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" />
              <span>{booking.partySize} khách</span>
            </div>
            <div className="text-xs font-semibold text-slate-600">
              {booking.tableId ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                  <Utensils className="w-3 h-3" /> Bàn: {booking.tableId}
                </span>
              ) : (
                <span className="text-slate-400 italic">Đang chờ Lễ tân xếp bàn</span>
              )}
            </div>
          </div>

          {/* Col 3: Contact & Note */}
          <div className="space-y-1.5 pt-4 md:pt-0 md:pl-6">
            <span className="text-slate-400 block text-[11px] uppercase font-bold tracking-wider">
              Liên hệ & Yêu cầu
            </span>
            <div className="font-semibold text-slate-900 text-xs">
              {booking.contactPhone ? `SĐT: ${booking.contactPhone}` : 'Không có SĐT'}
            </div>
            <p className="text-[11px] text-slate-500 italic line-clamp-2">
              {booking.note || 'Không có ghi chú thêm'}
            </p>
          </div>

          {/* Col 4: QR & Verifiable Token */}
          <div className="space-y-2 pt-4 md:pt-0 md:pl-6 flex flex-col items-start justify-between">
            <div>
              <span className="text-slate-400 block text-[11px] uppercase font-bold tracking-wider">
                Mã QR Check-in
              </span>
              <div className="mt-1 flex items-center gap-2">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-200">
                  <QrCode className="w-8 h-8" />
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  <div>SUBMITTED</div>
                  <div className="font-bold text-blue-700">EDA HƯỚNG 2</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Bottom Footer Notice */}
        <div className="bg-blue-50/60 p-4 sm:px-8 border-t border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Quy định hủy: Miễn phí trước giờ bắt đầu ca tối thiểu 120 phút. Quá 15 phút sau giờ hẹn không đến sẽ tính No-Show.
            </span>
          </div>
          <span className="font-mono text-[11px] text-blue-700 font-semibold">
            AggregateVersion: v{booking.version}
          </span>
        </div>
      </div>

      {/* Event-Driven Timeline View */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Kiểm toán luồng sự kiện
            </span>
            <h3 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
              Lịch Trình Sự Kiện (Tracking Timeline)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dữ liệu append-only lấy trực tiếp từ Tracking Service kèm tính năng phát hiện thiếu phiên bản (Gap Detection).
            </p>
          </div>
        </div>

        <TimelineView timeline={timeline} />
      </div>

      {/* Cancellation Request Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Yêu cầu hủy đặt bàn"
        description="Gửi lệnh hủy bất đồng bộ đến Operations Service theo quy tắc Cutoff 120 phút"
      >
        <form onSubmit={handleRequestCancel} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-slate-700 text-xs">
            <p className="font-bold text-blue-800">Lưu ý quy định thời gian:</p>
            <p className="mt-0.5 leading-relaxed">
              Lệnh hủy chỉ được chấp thuận nếu thời điểm gửi cách thời gian bắt đầu ca ít nhất 120 phút. 
              Nếu quá hạn, hệ thống sẽ tự động từ chối (409 CANCELLATION_REJECTED).
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Lý do hủy đặt bàn (Bắt buộc)
            </label>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="VD: Thay đổi lịch trình công tác, có việc gia đình đột xuất..."
              required
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCancelModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={isCancelling}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs disabled:opacity-50 flex items-center gap-1.5"
            >
              {isCancelling ? (
                <>
                  <LoadingSpinner size="sm" />
                  Đang gửi lệnh...
                </>
              ) : (
                'Xác nhận gửi yêu cầu hủy'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
