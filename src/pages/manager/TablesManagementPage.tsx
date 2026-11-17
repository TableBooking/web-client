import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import type { Table, Area } from '../../types';
import {
  Grid3X3,
  Plus,
  Users,
  Edit2,
  Lock,
  Unlock,
  RotateCw,
  Layers,
  ShieldAlert,
} from 'lucide-react';

export const TablesManagementPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Add Table Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTableId, setNewTableId] = useState('');
  const [newTableName, setNewTableName] = useState('');
  const [newTableAreaId, setNewTableAreaId] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState<number>(4);
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Edit Table Modal
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [editName, setEditName] = useState('');
  const [editCapacity, setEditCapacity] = useState<number>(4);
  const [editAreaId, setEditAreaId] = useState('');
  const [editActive, setEditActive] = useState<boolean>(true);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [tData, aData] = await Promise.all([
        operationsApi.getTables(),
        operationsApi.getAreas().catch(() => []),
      ]);
      setTables(tData);
      setAreas(aData);
      if (aData.length > 0 && !newTableAreaId) {
        setNewTableAreaId(aData[0].id);
      }
    } catch {
      setTables([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableId.trim() || !newTableAreaId) {
      toast.warning('Vui lòng điền đủ mã bàn và khu vực');
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await operationsApi.createTable({
        id: newTableId.trim().toUpperCase(),
        name: newTableName.trim() || undefined,
        areaId: newTableAreaId,
        capacity: newTableCapacity,
      });
      toast.success(`Tạo bàn ${newTableId.toUpperCase()} thành công!`);
      setIsAddModalOpen(false);
      setNewTableId('');
      setNewTableName('');
      setNewTableCapacity(4);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Không thể tạo bàn mới');
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const openEditModal = (t: Table) => {
    setEditingTable(t);
    setEditName(t.name || t.id);
    setEditCapacity(t.capacity);
    setEditAreaId(t.areaId);
    setEditActive(t.active);
  };

  const handleUpdateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTable) return;

    setIsSubmittingEdit(true);
    try {
      await operationsApi.updateTable(editingTable.id, {
        name: editName.trim() || undefined,
        capacity: editCapacity,
        areaId: editAreaId,
        active: editActive,
      });
      toast.success(`Cập nhật thông tin bàn ${editingTable.id} thành công!`);
      setEditingTable(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Không thể cập nhật bàn');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleToggleLock = async (table: Table) => {
    try {
      await operationsApi.updateTable(table.id, { active: !table.active });
      toast.success(`Đã ${table.active ? 'khóa' : 'mở khóa'} bàn ${table.id}`);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi thay đổi trạng thái bàn');
    }
  };

  const getAreaName = (areaId: string) => {
    return areas.find((a) => a.id === areaId)?.name || areaId;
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
            Quản lý Bàn ăn (Dining Tables)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Thiết lập mã bàn, sức chứa khách, khu vực phục vụ và trạng thái khóa
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/manager/areas"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition"
          >
            <Layers className="w-4 h-4 text-gray-500" />
            Quản lý Khu vực
          </Link>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            Thêm bàn mới
          </button>
        </div>
      </div>

      {/* Tables Grid */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải danh sách bàn..." className="py-20" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tables.map((table) => (
            <div
              key={table.id}
              className={`bg-white rounded-3xl p-6 border shadow-xs transition flex flex-col justify-between ${
                table.active
                  ? 'border-gray-200/80 hover:shadow-md'
                  : 'border-rose-200 bg-rose-50/20 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800">
                    {table.id}
                  </span>
                  <button
                    onClick={() => handleToggleLock(table)}
                    className={`p-1.5 rounded-lg text-xs font-medium transition ${
                      table.active
                        ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        : 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                    }`}
                    title={table.active ? 'Khóa bàn này' : 'Mở khóa bàn này'}
                  >
                    {table.active ? (
                      <span className="flex items-center gap-1">
                        <Unlock className="w-3.5 h-3.5" /> Mở
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> Khóa
                      </span>
                    )}
                  </button>
                </div>

                <h3 className="font-bold text-gray-900 text-base">{table.name || table.id}</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Khu vực: <strong className="text-gray-700">{getAreaName(table.areaId)}</strong>
                </p>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                  <span className="flex items-center gap-1 font-semibold">
                    <Users className="w-4 h-4 text-blue-600" /> Sức chứa: {table.capacity} người
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-end">
                <button
                  onClick={() => openEditModal(table)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-blue-600 transition"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Sửa thông tin
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Table Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Thêm bàn mới"
        description="Định nghĩa bàn ăn mới cho nhà hàng (sử dụng trong quy trình duyệt chỗ)."
      >
        <form onSubmit={handleCreateTable} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Mã bàn (ID duy nhất) <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={newTableId}
              onChange={(e) => setNewTableId(e.target.value)}
              required
              placeholder="Ví dụ: T05, VIP01..."
              className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Tên gọi hiển thị
            </label>
            <input
              type="text"
              value={newTableName}
              onChange={(e) => setNewTableName(e.target.value)}
              placeholder="Ví dụ: Bàn 5 cạnh cửa sổ"
              className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Khu vực bố trí <span className="text-rose-600">*</span>
            </label>
            <select
              value={newTableAreaId}
              onChange={(e) => setNewTableAreaId(e.target.value)}
              required
              className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (Mã: {a.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Sức chứa tối đa (người) <span className="text-rose-600">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={newTableCapacity}
              onChange={(e) => setNewTableCapacity(Number(e.target.value))}
              required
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
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : 'Tạo bàn'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Table Modal */}
      {editingTable && (
        <Modal
          isOpen={true}
          onClose={() => setEditingTable(null)}
          title={`Sửa bàn ${editingTable.id}`}
        >
          <form onSubmit={handleUpdateTable} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Tên hiển thị
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Khu vực
              </label>
              <select
                value={editAreaId}
                onChange={(e) => setEditAreaId(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Sức chứa (người)
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={editCapacity}
                onChange={(e) => setEditCapacity(Number(e.target.value))}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="editActive"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="editActive" className="text-sm font-medium text-gray-700">
                Cho phép hoạt động (Active)
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTable(null)}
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

