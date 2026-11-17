import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/booking';
import { StateBadge } from '../../components/ui/StateBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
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
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<PageMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const stateParam =
        selectedState === 'ALL' ? undefined : (selectedState as BookingState);
      const res = await bookingApi.getMyBookings({
        state: stateParam,
        page,
        limit: 10,
      });
      setBookings(res.data);
      setMeta(res.meta);
    } catch {
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedState, page]);

  const filterTabs = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'REQUESTED', label: 'Chờ duyệt' },
    { key: 'CONFIRMED', label: 'Đã xác nhận' },
    { key: 'CHECKED_IN', label: 'Đã check-in' },
    { key: 'SEATED', label: 'Đang dùng bữa' },
    { key: 'COMPLETED', label: 'Hoàn tất' },
    { key: 'CANCELLED', label: 'Đã hủy' },
    { key: 'REJECTED', label: 'Bị từ chối' },
    { key: 'NO_SHOW', label: 'Vắng mặt' },
  ];

  const parseSlot = (slotId: string) => {
    const parts = slotId.split('-');
    if (parts.length >= 4) {
      const date = parts.slice(0, 3).join('-');
      const slot = parts[3];
      return { date, slot: slot === 'lunch' ? 'Ca trưa (11:30)' : 'Ca tối (18:00)' };
    }
    return { date: slotId, slot: '' };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Lịch sử & Theo dõi
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Danh sách đặt bàn của tôi
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi tiến trình duyệt, phân bàn và xem lịch sử trạng thái
          </p>
        </div>

        <Link
          to="/bookings/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Đặt bàn mới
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
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              selectedState === tab.key
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải danh sách đặt bàn..." className="py-20" />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={BookmarkCheck}
          title="Không tìm thấy đặt bàn nào"
          description={
            selectedState === 'ALL'
              ? 'Bạn chưa tạo đơn đặt bàn nào tại nhà hàng.'
              : `Không có đặt bàn nào ở trạng thái ${selectedState}.`
          }
          action={
            <Link
              to="/bookings/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Tạo đặt bàn ngay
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
                  className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-blue-300 hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <StateBadge state={b.state} size="md" />
                      <span className="text-xs font-mono text-slate-400">
                        v{b.version}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                        <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{date}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-sm font-medium text-slate-600">{slot}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span>{b.partySize} người</span>
                        </div>

                        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 font-mono">
                          <Utensils className="w-4 h-4 text-slate-400" />
                          <span>
                            {b.tableId ? `Bàn: ${b.tableId}` : 'Chưa phân bàn'}
                          </span>
                        </div>
                      </div>

                      {b.note && (
                        <p className="text-xs text-slate-500 mt-3 line-clamp-1 italic bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                          "{b.note}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono truncate max-w-[150px]" title={b.bookingId}>
                      ID: {b.bookingId.slice(0, 8)}...
                    </span>

                    <Link
                      to={`/bookings/${b.bookingId}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700 transition"
                    >
                      Chi tiết & Tiến trình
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
