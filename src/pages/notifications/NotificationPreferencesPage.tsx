import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationsApi } from '../../api/notifications';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import type { NotificationPreferences } from '../../types';
import { Bell, Mail, ArrowLeft, Save, Loader2 } from 'lucide-react';

export const NotificationPreferencesPage: React.FC = () => {
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailEnabled: true,
    inAppEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const fetchPrefs = async () => {
      try {
        const data = await notificationsApi.getPreferences();
        setPreferences(data);
      } catch {
        setLoadError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrefs();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await notificationsApi.updatePreferences(preferences);
      setPreferences(updated);
      toast.success("Notification preferences saved.");
    } catch (err: any) {
      toast.error(err.message || "We couldn’t save your preferences. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header">
        <div>
          <Link
            to="/notifications"
            className="site-text-link mb-4"
            title="Back to notifications"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to notifications
          </Link>
          <h1 className="app-page-title">
            Notification preferences
          </h1>
        </div>
      </div>

      {loadError ? <p role="alert" className="p-4 rounded-xl bg-rose-50 text-rose-800">
        We couldn’t load your notification preferences. Reload the page to try again.
      </p> : isLoading ? (
        <LoadingSpinner size="lg" label="Loading preferences…" className="py-20" />
      ) : (
        <form onSubmit={handleSave} className="app-panel max-w-3xl p-6 sm:p-8 space-y-6">
          <div className="divide-y divide-ink-100">
            {/* Email notification toggle */}
            <div className="flex items-start justify-between gap-4 pb-6">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-brand-100 text-brand-600 mt-0.5">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="app-section-title text-ink-900">Email notifications</h2>
                  <p className="app-meta text-ink-600 mt-2">
                    Receive emails when your reservation is requested, confirmed, cancelled, or declined.
                  </p>
                </div>
              </div>

              <label className="app-toggle shrink-0">
                <input
                  type="checkbox"
                  aria-label="Email notifications"
                  checked={preferences.emailEnabled}
                  onChange={(e) =>
                    setPreferences({ ...preferences, emailEnabled: e.target.checked })
                  }
                  className="sr-only"
                />
                <span aria-hidden="true" />
              </label>
            </div>

            {/* In-app notification toggle */}
            <div className="flex items-start justify-between gap-4 pt-6">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-brand-100 text-brand-600 mt-0.5">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="app-section-title text-ink-900">In-app notifications</h2>
                  <p className="app-meta text-ink-600 mt-2">
                    See reservation updates in the notification list and navigation bell.
                  </p>
                </div>
              </div>

              <label className="app-toggle shrink-0">
                <input
                  type="checkbox"
                  aria-label="In-app notifications"
                  checked={preferences.inAppEnabled}
                  onChange={(e) =>
                    setPreferences({ ...preferences, inAppEnabled: e.target.checked })
                  }
                  className="sr-only"
                />
                <span aria-hidden="true" />
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-ink-100 flex flex-wrap items-center justify-between gap-4">
            <span className="app-meta text-ink-600">
              Changes apply to new updates after you save.
            </span>
            <button
              type="submit"
              disabled={isSaving}
              className="site-button site-button-primary"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
