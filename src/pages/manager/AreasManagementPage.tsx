import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import type { Area } from '../../types';
import { Layers, Plus, Edit2, Grid3X3 } from 'lucide-react';

export const AreasManagementPage: React.FC = () => {
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add Area Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAreaId, setNewAreaId] = useState('');
  const [newAreaName, setNewAreaName] = useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Edit Area Modal
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const [editName, setEditName] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const fetchAreas = async () => {
    setIsLoading(true);
    try {
      const data = await operationsApi.getAreas();
      setAreas(data);
    } catch {
      setAreas([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  const handleCreateArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaId.trim() || !newAreaName.trim()) {
      toast.warning('Vui lòng nhập đầy đủ mã và tên khu vực');
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await operationsApi.createArea({
        id: newAreaId.trim().toLowerCase(),
        name: newAreaName.trim(),
        active: true,
      });
      toast.success(`Đã thêm khu vực ${newAreaName.trim()}!`);
      setIsAddModalOpen(false);
      setNewAreaId('');
      setNewAreaName('');
      fetchAreas();
    } catch (err: any) {
      toast.error(err.message || 'Không thể tạo khu vực');
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const openEditModal = (a: Area) => {
    setEditingArea(a);
    setEditName(a.name);
    setEditActive(a.active);
  };

  const handleUpdateArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArea) return;

    setIsSubmittingEdit(true);
    try {
      await operationsApi.updateArea(editingArea.id, {
        name: editName.trim() || undefined,
        active: editActive,
      });
      toast.success(`Cập nhật khu vực ${editingArea.id} thành công!`);
      setEditingArea(null);
      fetchAreas();
    } catch (err: any) {
      toast.error(err.message || 'Không thể cập nhật khu vực');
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
            Quản trị không gian
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mt-1">
            Quản lý Khu vực (Dining Areas)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Thiết lập danh mục các không gian phòng tiệc, sảnh chính, sân vườn
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/manager/tables"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition"
          >
            <Grid3X3 className="w-4 h-4 text-gray-500" />
            Quản lý Bàn ăn
          </Link>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            Thêm khu vực mới
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải danh sách khu vực..." className="py-20" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {areas.map((area) => (
            <div
              key={area.id}
              className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800">
                    ID: {area.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      area.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        area.active ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    {area.active ? 'Hoạt động' : 'Đã khóa'}
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 text-lg">{area.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Khu vực phục vụ khách cho cả 2 ca trưa và ca tối.
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-gray-100 flex items-center justify-end">
                <button
                  onClick={() => openEditModal(area)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-blue-600 transition"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Sửa thông tin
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
        title="Thêm khu vực mới"
      >
        <form onSubmit={handleCreateArea} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Mã khu vực (ID) <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={newAreaId}
              onChange={(e) => setNewAreaId(e.target.value)}
              required
              placeholder="Ví dụ: terrace, rooftop, vip..."
              className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono lowercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Tên gọi khu vực <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              required
              placeholder="Ví dụ: Sân thượng ngoài trời"
              className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmittingAdd}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
            >
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : 'Tạo khu vực'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      {editingArea && (
        <Modal
          isOpen={true}
          onClose={() => setEditingArea(null)}
          title={`Sửa khu vực ${editingArea.id}`}
        >
          <form onSubmit={handleUpdateArea} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Tên gọi khu vực
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="editAreaActive"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="editAreaActive" className="text-sm font-medium text-gray-700">
                Khu vực đang mở phục vụ (Active)
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingArea(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmittingEdit}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
              >
                {isSubmittingEdit ? <LoadingSpinner size="sm" /> : 'Lưu cập nhật'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

