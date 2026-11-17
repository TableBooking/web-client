import React, { useState, useEffect } from 'react';
import { operationsApi } from '../../api/operations';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import type { SlotConfig } from '../../types';
import {
  Clock,
  Plus,
  Edit2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sun,
  Moon,
} from 'lucide-react';

export const SlotsManagementPage: React.FC = () => {
  const [slotConfigs, setSlotConfigs] = useState<SlotConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newStartsAt, setNewStartsAt] = useState('11:30');
  const [newEndsAt, setNewEndsAt] = useState('13:00');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Edit Modal State
  const [editingSlot, setEditingSlot] = useState<SlotConfig | null>(null);
  const [editStartsAt, setEditStartsAt] = useState('');
  const [editEndsAt, setEditEndsAt] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const fetchSlotConfigs = async () => {
    setIsLoading(true);
    try {
      const data = await operationsApi.getSlotConfigs();
      setSlotConfigs(data);
    } catch (err: any) {
      toast.error(err.message || 'Không thể tải danh sách ca phục vụ');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlotConfigs();
  }, []);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) {
      toast.warning('Vui lòng nhập mã ca (ví dụ: lunch, dinner, morning)');
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await operationsApi.createSlotConfig({
        code: newCode.trim().toLowerCase(),
        startsAtLocal: newStartsAt,
        endsAtLocal: newEndsAt,
      });
      toast.success(`Đã thêm cấu hình ca ${newCode}!`);
      setIsAddModalOpen(false);
      setNewCode('');
      fetchSlotConfigs();
    } catch (err: any) {
      toast.error(err.message || 'Không thể tạo ca phục vụ');
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const openEditModal = (slot: SlotConfig) => {
    setEditingSlot(slot);
    setEditStartsAt(slot.startsAtLocal);
    setEditEndsAt(slot.endsAtLocal);
    setEditActive(slot.active);
  };

  const handleUpdateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;

    setIsSubmittingEdit(true);
    try {
      await operationsApi.updateSlotConfig(editingSlot.code, {
        startsAtLocal: editStartsAt,
        endsAtLocal: editEndsAt,
        active: editActive,
      });
      toast.success(`Cập nhật ca ${editingSlot.code} thành công!`);
      setEditingSlot(null);
      fetchSlotConfigs();
    } catch (err: any) {
      toast.error(err.message || 'Không thể cập nhật ca phục vụ');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Cấu hình vận hành
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Cấu hình Ca phục vụ (Slot Configs)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Khung giờ bắt đầu và kết thúc các ca phục vụ (Giờ địa phương Asia/Ho_Chi_Minh)
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          Thêm ca mới
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải cấu hình ca..." className="py-20" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slotConfigs.map((slot) => (
            <div
              key={slot.code}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 uppercase border border-blue-200">
                    Mã ca: {slot.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      slot.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        slot.active ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    {slot.active ? 'Đang mở' : 'Tạm đóng'}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-xl capitalize">
                  {slot.code === 'lunch'
                    ? 'Ca trưa (Lunch)'
                    : slot.code === 'dinner'
                    ? 'Ca tối (Dinner)'
                    : slot.code}
                </h3>

                <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-sm">
                  <div>
                    <span className="text-[11px] text-slate-400 block font-semibold">BẮT ĐẦU</span>
                    <span className="font-extrabold text-slate-900 text-lg font-mono">
                      {slot.startsAtLocal}
                    </span>
                  </div>
                  <div className="text-slate-300 font-bold">→</div>
                  <div>
                    <span className="text-[11px] text-slate-400 block font-semibold text-right">KẾT THÚC</span>
                    <span className="font-extrabold text-slate-900 text-lg font-mono text-right">
                      {slot.endsAtLocal}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={() => openEditModal(slot)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 transition"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Sửa ca
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Thêm ca phục vụ mới"
      >
        <form onSubmit={handleCreateSlot} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Mã ca (code) <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              required
              placeholder="Ví dụ: morning, breakfast..."
              className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono lowercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Giờ bắt đầu
              </label>
              <input
                type="time"
                value={newStartsAt}
                onChange={(e) => setNewStartsAt(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Giờ kết thúc
              </label>
              <input
                type="time"
                value={newEndsAt}
                onChange={(e) => setNewEndsAt(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmittingAdd}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
            >
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : 'Tạo ca'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      {editingSlot && (
        <Modal
          isOpen={true}
          onClose={() => setEditingSlot(null)}
          title={`Sửa ca ${editingSlot.code}`}
        >
          <form onSubmit={handleUpdateSlot} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Giờ bắt đầu
                </label>
                <input
                  type="time"
                  value={editStartsAt}
                  onChange={(e) => setEditStartsAt(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Giờ kết thúc
                </label>
                <input
                  type="time"
                  value={editEndsAt}
                  onChange={(e) => setEditEndsAt(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="editSlotActive"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="editSlotActive" className="text-sm font-medium text-slate-700">
                Ca đang mở nhận khách (Active)
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmittingEdit}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
              >
                {isSubmittingEdit ? <LoadingSpinner size="sm" /> : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
