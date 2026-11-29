import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { authApi } from '../../api/auth';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { User, KeyRound, Save, Lock } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuthStore();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const updated = await authApi.updateMe({
        fullName,
        phone: phone.trim(),
      });
      updateUser(updated);
      toast.success("Profile updated.");
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update your profile. Please try again.");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("The new passwords don’t match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword,
        newPassword,
      });
      toast.success("Password updated.");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      toast.error(err.message || "Your current password is incorrect.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="site-container app-content space-y-8">
      <div className="app-page-header">
        <h1 className="app-page-title">Your account</h1>
        <p className="text-sm text-ink-500 mt-1">
          Manage your contact details and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left card: User overview badge */}
        <div className="app-panel p-6 space-y-4 text-center flex flex-col items-center h-fit">
          <div className="w-20 h-20 rounded-2xl bg-brand-600 flex items-center justify-center text-white text-3xl font-semibold">
            {user?.fullName?.charAt(0) || <User className="w-10 h-10" />}
          </div>
          <div>
            <h2 className="app-section-title">{user?.fullName}</h2>
            <p className="app-meta mt-1 break-all">{user?.email}</p>
          </div>

          <div className="w-full pt-4 border-t border-ink-100 flex items-center justify-between text-sm">
            <span className="text-ink-500">Account role</span>
            <span className="font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
              {user?.role === 'MANAGER' ? 'Manager' : user?.role === 'STAFF' ? 'Staff' : 'Customer'}
            </span>
          </div>

          <div className="w-full flex items-center justify-between text-sm">
            <span className="text-ink-500">Status</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              Active
            </span>
          </div>

          <div className="w-full flex items-center justify-between text-sm text-ink-500 truncate">
            <span>User ID:</span>
            <span className="truncate max-w-[120px]" title={user?.id}>
              {user?.id}
            </span>
          </div>
        </div>

        {/* Right side: Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Edit profile form */}
          <div className="app-panel p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-6">
              <User className="w-5 h-5 text-brand-600" />
              <h2 className="app-section-title">Contact details</h2>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="app-label block mb-2">
                  Full name
                </label>
                <input
                  id="profile-name"
                  autoComplete="name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="app-input"
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="app-label block mb-2">
                  Phone number
                </label>
                <input
                  id="profile-phone"
                  autoComplete="tel"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0901234567"
                  className="app-input"
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="app-label block mb-2">
                  Email address (read-only)
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="app-input cursor-not-allowed"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="site-button site-button-primary"
                >
                  {isUpdatingProfile ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Change password form */}
          <div className="app-panel p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-6">
              <KeyRound className="w-5 h-5 text-brand-600" />
              <h2 className="app-section-title">Change password</h2>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label htmlFor="profile-current-password" className="app-label block mb-2">
                  Current password
                </label>
                <input
                  id="profile-current-password"
                  autoComplete="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="app-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-new-password" className="app-label block mb-2">
                    New password (at least 8 characters)
                  </label>
                  <input
                    id="profile-new-password"
                    autoComplete="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="app-input"
                  />
                </div>

                <div>
                  <label htmlFor="profile-confirm-password" className="app-label block mb-2">
                    Confirm new password
                  </label>
                  <input
                    id="profile-confirm-password"
                    autoComplete="new-password"
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="app-input"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="site-button site-button-primary"
                >
                  {isChangingPassword ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Update password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
