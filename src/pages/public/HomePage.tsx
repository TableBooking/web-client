import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi } from '../../api/public';
import { STATE_CONFIG } from '../../components/ui/StateBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import type { Restaurant, Area, Availability, BookingState } from '../../types';
import {
  Calendar,
  Clock,
  Users,
  Search,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  Sparkles,
  MapPin,
  Phone,
  Star,
  ChevronRight,
  Flame,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick Booking & Availability widget state
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [date, setDate] = useState<string>(tomorrowStr);
  const [slotCode, setSlotCode] = useState<string>('dinner');
  const [partySize, setPartySize] = useState<number>(4);
  const [isChecking, setIsChecking] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<Availability | null>(null);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const [restData, areasData] = await Promise.allSettled([
          publicApi.getRestaurant(),
          publicApi.getAreas(),
        ]);
        if (restData.status === 'fulfilled') setRestaurant(restData.value);
        if (areasData.status === 'fulfilled') setAreas(areasData.value);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  const handleCheckAvailability = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsChecking(true);
    try {
      const res = await publicApi.checkAvailability(date, slotCode, partySize);
      setAvailabilityResult(res);
    } catch {
      setAvailabilityResult(null);
    } finally {
      setIsChecking(false);
    }
  };

  const handleDateShortcut = (daysAhead: number) => {
    const target = new Date();
    target.setDate(target.getDate() + daysAhead);
    const dateStr = target.toISOString().split('T')[0];
    setDate(dateStr);
    setAvailabilityResult(null);
  };

  const statesOrder: BookingState[] = [
    'REQUESTED',
    'CONFIRMED',
    'CHECKED_IN',
    'SEATED',
    'COMPLETED',
  ];

  // Signature dishes
  const SIGNATURE_DISHES = [
    {
      name: 'Bò Wagyu A5 Nướng Truffle',
      category: 'Món Chính Đặc Biệt',
      price: '890.000 ₫',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
      description: 'Thịt bò thượng hạng áp chảo sốt nấm Truffle đen Alba cùng măng tây hữu cơ.',
    },
    {
      name: 'Cá Hồi Nauy Áp Chảo Thảo Mộc',
      category: 'Hải Sản Cao Cấp',
      price: '520.000 ₫',
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80',
      description: 'Cá hồi tươi từ vùng biển băng Nauy, sốt bơ chanh vàng và khoai tây nghiền mịn.',
    },
    {
      name: 'Tôm Hùm Nha Trang Đút Lò Phô Mai',
      category: 'Món Độc Quyền',
      price: '1.250.000 ₫',
      image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80',
      description: 'Tôm hùm tươi sống bỏ lò với phô mai Gruyère thượng hạng và rượu vang trắng.',
    },
    {
      name: 'Bánh Mousse Socola Hoàng Gia',
      category: 'Tráng Miệng',
      price: '190.000 ₫',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
      description: 'Socola Bỉ 72% nguyên chất kết hợp quả mọng rừng chua ngọt thanh mát.',
    },
  ];

  return (
    <div className="space-y-16 pb-24">
      {/* Hero Section: Bright, Minimalist & Blue theme */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-slate-50 text-slate-900 pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b border-blue-100">
        <div className="relative max-w-7xl mx-auto space-y-10">
          {/* Hero Header */}
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/70 text-blue-700 text-xs font-semibold border border-blue-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Ẩm Thực Tinh Tế • Hệ Thống Đặt Bàn Hướng Sự Kiện V2
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-slate-900">
              Trải Nghiệm Ẩm Thực <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700">
                Tinh Tế & Không Lo Trùng Bàn
              </span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Chào mừng quý khách đến với{' '}
              <strong className="text-slate-900 font-semibold">{restaurant?.name || 'GourmetTable Restaurant'}</strong>.
              Hệ thống đặt bàn thông minh áp dụng kiến trúc Event-Driven, xác nhận bất đồng bộ chuẩn xác
              và minh bạch lịch trình phục vụ.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
              <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                {restaurant?.address || 'Bạch Đằng, Hải Châu, Đà Nẵng'}
              </span>
              <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                <Phone className="w-3.5 h-3.5 text-blue-600" />
                {restaurant?.phone || '0236 888 999'}
              </span>
              <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-blue-700 font-semibold shadow-xs">
                <Star className="w-3.5 h-3.5 fill-blue-500 text-blue-500" />
                4.9/5 (1.400+ đánh giá)
              </span>
            </div>
          </div>

          {/* Unified Booking Bar Widget */}
          <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl shadow-blue-900/5 border border-blue-100 max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                <h3 className="text-base font-bold text-slate-900">
                  Tìm Bàn Trống Trực Tuyến
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Ca trưa (11:30 - 13:00) • Ca tối (18:00 - 19:30)
              </span>
            </div>

            <form onSubmit={handleCheckAvailability} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* 1. Date Selector with Shortcut Chips */}
                <div className="md:col-span-4 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    1. Ngày dùng bữa
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setAvailabilityResult(null);
                      }}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-900 bg-slate-50/50"
                    />
                  </div>
                  {/* Shortcut Pills */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleDateShortcut(0)}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition text-slate-600"
                    >
                      Hôm nay
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDateShortcut(1)}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition text-slate-600"
                    >
                      Ngày mai
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDateShortcut(2)}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition text-slate-600"
                    >
                      Ngày kia
                    </button>
                  </div>
                </div>

                {/* 2. Slot Selector */}
                <div className="md:col-span-3 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    2. Ca phục vụ
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 h-[42px]">
                    <button
                      type="button"
                      onClick={() => {
                        setSlotCode('lunch');
                        setAvailabilityResult(null);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl text-xs font-bold border transition ${
                        slotCode === 'lunch'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>Trưa</span>
                      <span className="text-[10px] font-normal opacity-90">11:30</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSlotCode('dinner');
                        setAvailabilityResult(null);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl text-xs font-bold border transition ${
                        slotCode === 'dinner'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>Tối</span>
                      <span className="text-[10px] font-normal opacity-90">18:00</span>
                    </button>
                  </div>
                </div>

                {/* 3. Party Size Selector: Supports 1-12 guests */}
                <div className="md:col-span-3 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    3. Số khách ({partySize} người)
                  </label>
                  <select
                    value={partySize}
                    onChange={(e) => {
                      setPartySize(Number(e.target.value));
                      setAvailabilityResult(null);
                    }}
                    className="w-full h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                      <option key={num} value={num}>
                        {num} người ({num <= 2 ? 'Cặp đôi/Đơn' : num <= 6 ? 'Gia đình' : 'Tiệc nhóm lớn'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4. Action Button */}
                <div className="md:col-span-2 flex items-end">
                  <button
                    type="submit"
                    disabled={isChecking}
                    className="w-full h-[42px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-md shadow-blue-600/25 disabled:opacity-50"
                  >
                    {isChecking ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        Tìm bàn
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Live Availability Feedback Result Banner */}
            {availabilityResult && (
              <div className="mt-6 p-4 rounded-2xl border transition-all animate-in fade-in slide-in-from-top-2 bg-blue-50/50 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {availabilityResult.available ? (
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                      <XCircle className="w-6 h-6" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {availabilityResult.available
                          ? 'Còn bàn trống phù hợp cho bạn!'
                          : 'Hiện đã kín bàn cho thời gian này'}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                          availabilityResult.available
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {availabilityResult.availableTableCount} bàn trống
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ngày <strong>{availabilityResult.date}</strong> • Ca{' '}
                      <strong className="uppercase">{availabilityResult.slotCode}</strong> • Nhóm{' '}
                      <strong>{availabilityResult.partySize} khách</strong>
                    </p>
                  </div>
                </div>

                {availabilityResult.available && (
                  <button
                    onClick={() =>
                      navigate(
                        `/bookings/new?date=${availabilityResult.date}&slotCode=${availabilityResult.slotCode}&partySize=${availabilityResult.partySize}`
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/25 transition shrink-0"
                  >
                    Tiến hành đặt bàn này
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Signature Cuisine Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-blue-500" />
              Thực Đơn Tinh Hoa
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Món Ăn Nổi Bật Của Bếp Trưởng
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              Được chế biến từ nguyên liệu tuyển chọn mỗi ngày, hòa quyện giữa phong vị ẩm thực Á - Âu thượng đỉnh.
            </p>
          </div>
          <Link
            to="/bookings/new"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 group self-start md:self-auto"
          >
            Đặt bàn để thưởng thức
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SIGNATURE_DISHES.map((dish, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white font-mono text-xs font-bold shadow-xs">
                    {dish.price}
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                    {dish.category}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mt-1 group-hover:text-blue-700 transition">
                    {dish.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {dish.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2">
                <Link
                  to="/bookings/new"
                  className="w-full py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold flex items-center justify-center gap-1 transition border border-slate-200"
                >
                  Đặt chỗ cho món này
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dining Areas & Spaces */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Không Gian Ẩm Thực
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Khu Vực Phục Vụ Đa Dạng
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Từ không gian ấm cúng trong nhà đến sân vườn thoáng đãng hay phòng tiệc VIP riêng tư.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Area 1: Indoor */}
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-lg transition">
            <div className="h-52 overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80"
                alt="Indoor"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                  Khu INDOOR
                </span>
                <span className="text-xs text-slate-500">Bàn 2 – 6 chỗ</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Sảnh Tiệc Chính (Main Dining)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ánh đèn vàng ấm cúng, âm nhạc du dương, điều hòa êm dịu thích hợp cho bữa tối gia đình hoặc hẹn hò lãng mạn.
              </p>
              <div className="pt-2">
                <Link
                  to="/bookings/new"
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  Chọn bàn sảnh chính <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Area 2: Outdoor */}
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-lg transition">
            <div className="h-52 overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
                alt="Outdoor"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800">
                  Khu OUTDOOR
                </span>
                <span className="text-xs text-slate-500">Bàn 2 – 6 chỗ</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Sân Vườn (Sky Garden Terrace)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Không gian ngoài trời nhiều mảng xanh, ngắm hoàng hôn và phố phường về đêm, gió trời tự nhiên thoáng đãng.
              </p>
              <div className="pt-2">
                <Link
                  to="/bookings/new"
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  Chọn bàn sân vườn <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Area 3: VIP Suite */}
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-lg transition">
            <div className="h-52 overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80"
                alt="VIP"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">
                  Khu VIP
                </span>
                <span className="text-xs text-slate-500">Bàn 4 – 12 chỗ</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Phòng Riêng VIP (Executive Suite)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Riêng tư tuyệt đối với phục vụ chuyên biệt, thiết kế nội thất sang trọng dành cho tiệc tiếp đối tác VIP.
              </p>
              <div className="pt-2">
                <Link
                  to="/bookings/new"
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  Chọn phòng VIP <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Accolades & Trust Badges */}
      <section className="bg-blue-50/50 py-12 border-y border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-blue-100 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">Cam Kết Không Double Booking</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Cơ chế Transactional Outbox + Optimistic Locking CSDL đảm bảo mỗi bàn chỉ cấp cho đúng 1 chủ tiệc trong ca.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-blue-100 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">Miễn Phí Hủy Trước 120 Phút</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Khách hàng hoàn toàn chủ động gửi lệnh hủy trực tuyến miễn phí trước giờ phục vụ tối thiểu 2 tiếng.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-blue-100 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">Hạ Tầng Bền Bỉ Chịu Lỗi</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Dữ liệu đồng bộ qua RabbitMQ Message Bus; sự cố Notification không làm gián đoạn đặt bàn và phục vụ.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* State Machine Visualizer (Hướng 2 Demonstration) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-lg border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 mb-3">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                Đặc Tả Hướng 2 — EDA & State Machine
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Vòng Đời Trạng Thái Bàn & Kiểm Toán Sự Kiện
              </h2>
              <p className="text-slate-500 text-sm mt-2 max-w-2xl">
                Quá trình phục vụ trải qua các bước chặt chẽ, ghi nhận vết sự kiện (Audit Log) theo aggregateVersion 
                và tự động phát hiện phiên bản gián đoạn.
              </p>
            </div>
            <Link
              to="/bookings/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/25 transition shrink-0"
            >
              Đặt bàn trải nghiệm ngay
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statesOrder.map((st, idx) => {
              const cfg = STATE_CONFIG[st];
              const Icon = cfg.icon;
              return (
                <div
                  key={st}
                  className="bg-slate-50/80 border border-slate-200 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between group hover:border-blue-400 hover:bg-blue-50/30 transition"
                >
                  <div className="text-[10px] font-mono text-slate-500 font-bold mb-2 flex items-center justify-between">
                    <span>BƯỚC {idx + 1}</span>
                    <span className="text-blue-600">v{idx + 1}</span>
                  </div>

                  <div>
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-slate-900 text-base leading-tight">{cfg.label}</h4>
                    <p className="font-mono text-[11px] text-slate-500 mt-0.5">{st}</p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{cfg.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>
                <strong>REJECTED / CANCELLED / NO_SHOW:</strong> Trạng thái kết thúc, giải phóng bàn ngay lập tức.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span>
                <strong>Allocation Lock:</strong> Duyệt bàn yêu cầu khóa (tableId, slotId) chống double booking.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span>
                <strong>Idempotency:</strong> Header Idempotency-Key đảm bảo không tạo booking trùng.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
