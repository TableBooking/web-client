import React, { useState, useEffect } from 'react';
import { authApi } from '../../api/auth';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import type { User, PageMeta } from '../../types';
import {
  Users,
  UserPlus,
  Mail,
  User as UserIcon,
  Lock,
  RotateCw,
  ShieldAlert,
  UserCheck,
  UserX,
} from 'lucide-react';

export const StaffManagementPage: React.FC = () => {
  const [staffList, setStaffList] = useState<User[]>([]);
  const [meta, setMeta] = useState<PageMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Add Staff Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('Demo123!');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  const fetchStaff = async () => {
    setIsLoading(true);
    try {
      const res = await authApi.getStaffList(page, 10);
      setStaffList(res.data);
      setMeta(res.meta);
    } catch {
      setStaffList([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [page]);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.warning('Mật khẩu tối thiểu 8 ký tự');
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await authApi.createStaff({
        email: email.trim().toLowerCase(),
        fullName: fullName.trim(),
        password,
      });
      toast.success(`Tạo tài khoản lễ tân cho ${fullName.trim()} thành công!`);
      setIsAddModalOpen(false);
      setEmail('');
      setFullName('');
      setPassword('Demo123!');
      fetchStaff();
    } catch (err: any) {
      toast.error(err.message || 'Không thể tạo tài khoản nhân viên');
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const handleToggleStatus = async (user: User) => {
    try {
      await authApi.updateAccountStatus(user.id, !user.active);
      toast.success(
        `Đã ${user.active ? 'khóa' : 'mở khóa'} tài khoản của ${user.fullName}`
      );
      fetchStaff();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi cập nhật trạng thái');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Quản trị nhân sự
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mt-1">
            Quản lý Nhân sự Lễ tân (Staff)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tạo tài khoản lễ tân, quản lý quyền điều phối và khóa/mở tài khoản
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
        >
          <UserPlus className="w-4 h-4" />
          Thêm nhân viên mới
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Đang tải danh sách nhân viên..." className="py-20" />
      ) : (
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50/70 border-b border-gray-100 text-[11px] uppercase tracking-wider font-semibold text-gray-500">
                <tr>
                  <th className="px-6 py-4">Nhân viên</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Vai trò</th>
                  <th className="px-6 py-4">Trạng thái</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {staffList.map((st) => (
                  <tr key={st.id} className="hover:bg-gray-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm">
                          {st.fullName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{st.fullName}</div>
                          <div className="text-[11px] font-mono text-gray-400">
                            ID: {st.id.slice(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-gray-700">{st.email}</td>

                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                        {st.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                          st.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            st.active ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {st.active ? 'Đang hoạt động' : 'Đã bị khóa'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(st)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                          st.active
                            ? 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        }`}
                      >
                        {st.active ? 'Khóa tài khoản' : 'Kích hoạt lại'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Thêm nhân viên lễ tân mới"
        description="Tài khoản mới sẽ có quyền STAFF để truy cập bảng điều phối và xử lý đơn."
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Họ và tên nhân viên <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Nguyễn Thị Lễ Tân"
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Email đăng nhập <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="letan@example.test"
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Mật khẩu khởi tạo <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Demo123!"
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>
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
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : 'Tạo nhân viên'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

