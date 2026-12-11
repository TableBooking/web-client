import React, { useState, useEffect } from 'react';
import { authApi } from '../../api/auth';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { TableScroll } from '../../components/ui/TableScroll';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadError } from '../../components/ui/LoadError';
import type { User, PageMeta } from '../../types';
import {
  UserPlus,
  Mail,
  User as UserIcon,
  Lock,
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
  const [loadError, setLoadError] = useState(false);

  // Add Staff Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('Demo123!');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  const fetchStaff = async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const res = await authApi.getStaffList(page, 10);
      setStaffList(res.data);
      setMeta(res.meta);
    } catch {
      setLoadError(true);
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
      toast.warning("Use a password with at least 8 characters.");
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await authApi.createStaff({
        email: email.trim().toLowerCase(),
        fullName: fullName.trim(),
        password,
      });
      toast.success(`Created staff account for ${fullName.trim()} successfully.`);
      setIsAddModalOpen(false);
      setEmail('');
      setFullName('');
      setPassword('Demo123!');
      fetchStaff();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t create the staff account. Please try again.");
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const handleToggleStatus = async (user: User) => {
    try {
      await authApi.updateAccountStatus(user.id, !user.active);
      toast.success(
        `Account ${user.active ? 'deactivated' : 'reactivated'} for ${user.fullName}.`
      );
      fetchStaff();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update the account status. Please try again.");
    }
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Staff accounts
          </h1>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="site-button site-button-primary"
        >
          <UserPlus className="w-4 h-4" />
          Add staff member
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading staff accounts…" className="py-20" />
      ) : loadError ? (
        <LoadError message="We couldn’t load staff accounts. Please try again." onRetry={fetchStaff} />
      ) : staffList.length === 0 ? (
        <EmptyState icon={UserPlus} title="No staff accounts" description="Add a staff member to give them access to reservation operations." />
      ) : (
        <div className="app-table-panel">
          <TableScroll label="Staff accounts">
            <table className="app-table app-table-staff text-left text-ink-600">
              <colgroup><col /><col /><col /><col /><col /></colgroup>
              <thead className="bg-ink-50/70 border-b border-ink-100 text-sm font-semibold text-ink-500">
                <tr>
                  <th className="px-6 py-4">Staff member</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 font-medium">
                {staffList.map((st) => (
                  <tr key={st.id} className="hover:bg-ink-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 shrink-0 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center font-semibold text-sm">
                          {st.fullName.charAt(0)}
                        </div>
                        <div className="min-w-0 app-table-copy font-semibold text-ink-900">{st.fullName}</div>
                      </div>
                    </td>

                    <td className="app-table-copy px-6 py-4 text-sm text-ink-700">{st.email}</td>

                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-sm font-semibold bg-brand-50 text-brand-800 border border-brand-200">
                        {st.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1 rounded-full ${
                          st.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {st.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(st)}
                        className={`site-button site-button-compact ${st.active ? 'site-button-danger' : 'site-button-secondary'}`}
                      >
                        {st.active ? "Deactivate account" : "Reactivate account"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>

          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add a staff member"
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div>
            <label htmlFor="full-name" className="app-label block text-ink-700 mb-1.5">
              Staff member’s full name <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Alex Morgan"
                className="app-input w-full pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="app-label block text-ink-700 mb-1.5">
              Email address <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="letan@example.test"
                className="app-input w-full pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="app-label block text-ink-700 mb-1.5">
              Initial password <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Demo123!"
                className="app-input w-full pl-10"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="site-button site-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingAdd}
              className="site-button site-button-primary disabled:opacity-50"
            >
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : "Create staff account"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

