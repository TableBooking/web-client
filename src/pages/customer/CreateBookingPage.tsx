import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { bookingApi } from '../../api/booking';
import { publicApi } from '../../api/public';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Calendar,
  Clock,
  Users,
  Phone,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Heart,
  Briefcase,
  Cake,
  Leaf,
  Check,
} from 'lucide-react';
import type { Availability } from '../../types';

export const CreateBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const [date, setDate] = useState<string>(searchParams.get('date') || defaultDate);
  const [slotCode, setSlotCode] = useState<string>(searchParams.get('slotCode') || 'dinner');
  const [partySize, setPartySize] = useState<number>(
    Number(searchParams.get('partySize')) || 4
  );
  const [contactPhone, setContactPhone] = useState<string>(user?.phone || '');
  const [note, setNote] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');

  const [availability, setAvailability] = useState<Availability | null>(null);
  const [isCheckingAvail, setIsCheckingAvail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [queuedStatus, setQueuedStatus] = useState<{
    bookingId: string;
    step: 'QUEUED' | 'REQUESTED';
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize unique idempotency key
  useEffect(() => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      setIdempotencyKey(crypto.randomUUID());
    } else {
      setIdempotencyKey(`idem-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`);
    }
  }, []);

  // Pre-check availability when date/slot/size changes
  useEffect(() => {
    if (!date || !slotCode || !partySize) return;

    let isMounted = true;
    const check = async () => {
      setIsCheckingAvail(true);
      try {
        const res = await publicApi.checkAvailability(date, slotCode, partySize);
        if (isMounted) setAvailability(res);
      } catch {
        if (isMounted) setAvailability(null);
      } finally {
        if (isMounted) setIsCheckingAvail(false);
      }
    };

    const timer = setTimeout(check, 250);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [date, slotCode, partySize]);

  const handleDateShortcut = (daysAhead: number) => {
    const target = new Date();
    target.setDate(target.getDate() + daysAhead);
    setDate(target.toISOString().split('T')[0]);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const OCCASION_TAGS = [
    { id: 'birthday', label: 'Sinh nhật / Kỷ niệm', icon: Cake },
    { id: 'romantic', label: 'Hẹn hò lãng mạn', icon: Heart },
    { id: 'business', label: 'Gặp gỡ đối tác', icon: Briefcase },
    { id: 'window', label: 'Bàn cạnh cửa sổ', icon: Sun },
    { id: 'vegetarian', label: 'Ăn chay / Dị ứng', icon: Leaf },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const slotId = `${date}-${slotCode}`;

    if (partySize < 1 || partySize > 12) {
      setErrorMessage('Số lượng khách cho mỗi bàn từ 1 đến 12 người (theo quy định nhà hàng).');
      return;
    }

    // Combine tags into note
    const finalNote = [
      selectedTags.length > 0 ? `[Yêu cầu: ${selectedTags.join(', ')}]` : '',
      note.trim(),
    ]
      .filter(Boolean)
      .join(' - ');

    setIsSubmitting(true);
    try {
      const receipt = await bookingApi.createBooking(
        {
          slotId,
          partySize,
          note: finalNote || undefined,
          contactPhone: contactPhone.trim() || undefined,
        },
        idempotencyKey
      );

      // Successfully queued (202 Accepted)
      setQueuedStatus({ bookingId: receipt.bookingId, step: 'QUEUED' });
      toast.info('Đã nhận yêu cầu — đang xử lý (202 Accepted)...');

      // Poll every 2 seconds (quy định 2-3s) until state updates from QUEUED to REQUESTED
      let attempts = 0;
      const pollInterval = setInterval(async () => {
        attempts++;
        try {
          const booking = await bookingApi.getBooking(receipt.bookingId);
          if (booking.state === 'REQUESTED' || attempts >= 8) {
            clearInterval(pollInterval);
            setQueuedStatus({ bookingId: receipt.bookingId, step: 'REQUESTED' });
            toast.success('Yêu cầu đặt bàn đã tiếp nhận thành công (REQUESTED v1)!');
            setTimeout(() => {
              navigate(`/bookings/${receipt.bookingId}`);
            }, 800);
          }
        } catch {
          if (attempts >= 8) {
            clearInterval(pollInterval);
            navigate(`/bookings/${receipt.bookingId}`);
          }
        }
      }, 2000);
    } catch (err: any) {
      setErrorMessage(
        err.message || 'Không thể tạo yêu cầu đặt bàn. Vui lòng thử lại.'
      );
      setIsSubmitting(false);
      setQueuedStatus(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Queued processing overlay: Displays "Đã nhận yêu cầu — đang xử lý" per spec */}
      {queuedStatus && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center space-y-5 shadow-2xl animate-in zoom-in-95 border border-blue-200">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              {queuedStatus.step === 'QUEUED' ? (
                <LoadingSpinner size="lg" />
              ) : (
                <CheckCircle2 className="w-10 h-10 text-emerald-500 animate-in zoom-in" />
              )}
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider">
                {queuedStatus.step === 'QUEUED' ? '202 Accepted • Outbox Enqueue' : 'Consumer Synced'}
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1">
                {queuedStatus.step === 'QUEUED'
                  ? 'Đã nhận yêu cầu — đang xử lý'
                  : 'Đã tiếp nhận yêu cầu đặt bàn!'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-mono break-all">
                Mã yêu cầu: {queuedStatus.bookingId}
              </p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-blue-50/50 p-3 rounded-xl border border-blue-100">
              {queuedStatus.step === 'QUEUED'
                ? 'Hệ thống đang lưu sự kiện booking.requested.v1 vào Outbox và chuyển qua RabbitMQ đến Operations Service...'
                : 'Đang chuyển bạn đến trang chi tiết để theo dõi tiến trình phê duyệt...'}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
          Quy Trình Đặt Bàn Khách Hàng
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
          Đặt Chỗ Tại Nhà Hàng
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Hệ thống đảm bảo chống trùng chỗ (Idempotency Key) và phản hồi tức thì qua hàng đợi bất đồng bộ.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>{errorMessage}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Form (7 cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
          {/* Step 1: Date & Shortcut Pills */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  1
                </span>
                Ngày dùng bữa
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDateShortcut(0)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition"
                >
                  Hôm nay
                </button>
                <button
                  type="button"
                  onClick={() => handleDateShortcut(1)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition"
                >
                  Ngày mai
                </button>
                <button
                  type="button"
                  onClick={() => handleDateShortcut(2)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition"
                >
                  Ngày kia
                </button>
              </div>
            </div>

            <div className="relative">
              <Calendar className="w-5 h-5 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-900 bg-slate-50/50"
              />
            </div>
          </div>

          {/* Step 2: Slot Selection (Lunch / Dinner Cards) */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                2
              </span>
              Khung giờ phục vụ (Ca)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSlotCode('lunch')}
                className={`p-4 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                  slotCode === 'lunch'
                    ? 'bg-blue-50/70 border-blue-500 ring-2 ring-blue-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    slotCode === 'lunch'
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Ca Trưa</span>
                    {slotCode === 'lunch' && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 bg-blue-200 text-blue-900 rounded">
                        Đang chọn
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono font-semibold text-blue-700 mt-0.5">
                    11:30 – 13:00
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Thích hợp bữa trưa văn phòng, gặp gỡ thân mật
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSlotCode('dinner')}
                className={`p-4 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                  slotCode === 'dinner'
                    ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    slotCode === 'dinner'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}
                >
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Ca Tối</span>
                    {slotCode === 'dinner' && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 bg-indigo-200 text-indigo-900 rounded">
                        Đang chọn
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono font-semibold text-indigo-700 mt-0.5">
                    18:00 – 19:30
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Lãng mạn, ẩm thực tinh hoa cùng gia đình & đối tác
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Step 3: Party Size (1 to 12 guests) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  3
                </span>
                Số lượng khách (1 – 12 người)
              </label>
              <span className="text-xs text-blue-700 font-bold">
                {partySize} người
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPartySize(num)}
                  className={`py-2.5 rounded-xl font-bold text-xs border transition flex flex-col items-center justify-center ${
                    partySize === num
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{num}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 4: Special Occasion Tags & Contact */}
          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                4
              </span>
              Yêu cầu đặc biệt & Thông tin liên hệ
            </label>

            {/* Quick Occasion Tags */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-600">Gợi ý yêu cầu nhanh:</span>
              <div className="flex flex-wrap gap-2">
                {OCCASION_TAGS.map((tag) => {
                  const Icon = tag.icon;
                  const active = selectedTags.includes(tag.label);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.label)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Số điện thoại người liên hệ
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="VD: 0905 123 456"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ghi chú bổ sung (tùy chọn)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="VD: Tôi đến muộn 10 phút, chuẩn bị 1 ghế cao cho em bé..."
                  rows={2}
                  maxLength={500}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" />
                  Đang ghi nhận đơn vào Outbox...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Xác nhận gửi yêu cầu đặt bàn
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Sticky Preview Ticket (5 cols) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-blue-200 shadow-md space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="text-xs font-mono font-bold text-blue-700 uppercase">
                Vé Xem Trước (Dining Pass)
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Idempotency Bật
              </span>
            </div>

            {/* Restaurant & Booking Snapshot */}
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Nhà hàng:</span>
                <span className="text-sm font-bold text-slate-900 block mt-0.5">
                  GourmetTable Restaurant
                </span>
                <span className="text-slate-500 block text-[11px] mt-0.5">
                  Đà Nẵng • 0236 888 999
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày hẹn:</span>
                  <span className="font-bold text-slate-900 text-xs mt-0.5 block">
                    {date}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Ca phục vụ:</span>
                  <span className="font-bold text-blue-700 text-xs mt-0.5 block uppercase">
                    {slotCode === 'lunch' ? 'Trưa (11:30)' : 'Tối (18:00)'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Số lượng:</span>
                  <span className="font-bold text-slate-900 text-xs mt-0.5 block">
                    {partySize} khách
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Tình trạng bàn:</span>
                  <span className="font-bold text-emerald-700 text-xs mt-0.5 block">
                    {isCheckingAvail
                      ? 'Đang kiểm tra...'
                      : availability?.available
                      ? `${availability.availableTableCount} bàn trống`
                      : 'Đầy bàn'}
                  </span>
                </div>
              </div>

              {selectedTags.length > 0 && (
                <div>
                  <span className="text-slate-400 block text-[11px] mb-1">Yêu cầu kèm theo:</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedTags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Safety policy highlights */}
            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Miễn phí hủy đơn trước giờ phục vụ tối thiểu 120 phút.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Không lo gửi 2 lần nhờ khóa Idempotency duy nhất.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Bàn được giữ tối đa 15 phút sau giờ bắt đầu ca.</span>
              </div>
            </div>

            {/* Technical Idempotency preview */}
            <div className="pt-2 text-[10px] font-mono bg-slate-900 text-slate-300 p-3 rounded-xl border border-slate-800">
              <span className="text-blue-400 block font-semibold mb-0.5">Idempotency-Key Header:</span>
              <span className="break-all">{idempotencyKey}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
