import React, { useState, useEffect } from 'react';
import { operationsApi } from '../../api/operations';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import type { SlotConfig } from '../../types';
import {
  Plus,
  Edit2,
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
      toast.error(err.message || "We couldn’t load the dining times. Please try again.");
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
      toast.warning("Enter a dining time code, such as lunch or dinner.");
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await operationsApi.createSlotConfig({
        code: newCode.trim().toLowerCase(),
        startsAtLocal: newStartsAt,
        endsAtLocal: newEndsAt,
      });
      toast.success(`Added dining time ${newCode}!`);
      setIsAddModalOpen(false);
      setNewCode('');
      fetchSlotConfigs();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t create the dining time. Please try again.");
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
      toast.success(`Updated dining time ${editingSlot.code} successfully.`);
      setEditingSlot(null);
      fetchSlotConfigs();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update the dining time. Please try again.");
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Dining times
          </h1>
          <p className="app-meta mt-2">
            Set service start and end times in the restaurant’s local time zone (Asia/Ho_Chi_Minh).
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="site-button site-button-primary"
        >
          <Plus className="w-4 h-4" />
          Add dining time
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading dining times…" className="py-20" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slotConfigs.map((slot) => (
            <div
              key={slot.code}
              className="app-panel p-6 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="tabular-nums text-sm font-semibold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-800 border border-brand-200">
                    Code: {slot.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-full ${
                      slot.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {slot.active ? "Open" : "Closed"}
                  </span>
                </div>

                <h3 className="app-section-title text-ink-900 capitalize">
                  {slot.code === 'lunch'
                    ? "Lunch"
                    : slot.code === 'dinner'
                    ? "Dinner"
                    : slot.code}
                </h3>

                <div className="mt-4 p-4 rounded-2xl bg-ink-50 border border-ink-100 flex items-center justify-between text-sm">
                  <div>
                    <span className="text-sm text-ink-500 block font-semibold">Starts</span>
                    <span className="font-semibold text-ink-900 text-lg tabular-nums">
                      {slot.startsAtLocal}
                    </span>
                  </div>
                  <div className="text-ink-300 font-semibold">→</div>
                  <div>
                    <span className="text-sm text-ink-500 block font-semibold text-right">Ends</span>
                    <span className="font-semibold text-ink-900 text-lg tabular-nums text-right">
                      {slot.endsAtLocal}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-ink-100 flex items-center justify-end">
                <button
                  onClick={() => openEditModal(slot)}
                  className="site-button site-button-secondary"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit dining time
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
        title="Add a dining time"
      >
        <form onSubmit={handleCreateSlot} className="space-y-4">
          <div>
            <label htmlFor="new-code" className="app-label block text-ink-700 mb-1.5">
              Dining time code <span className="text-rose-600">*</span>
            </label>
            <input
              id="new-code"
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              required
              placeholder="For example: lunch or dinner"
              className="app-input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-starts-at" className="app-label block text-ink-700 mb-1.5">
                Start time
              </label>
              <input
                id="new-starts-at"
                type="time"
                value={newStartsAt}
                onChange={(e) => setNewStartsAt(e.target.value)}
                required
                className="app-input w-full"
              />
            </div>
            <div>
              <label htmlFor="new-ends-at" className="app-label block text-ink-700 mb-1.5">
                End time
              </label>
              <input
                id="new-ends-at"
                type="time"
                value={newEndsAt}
                onChange={(e) => setNewEndsAt(e.target.value)}
                required
                className="app-input w-full"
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
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : "Create dining time"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      {editingSlot && (
        <Modal
          isOpen={true}
          onClose={() => setEditingSlot(null)}
          title={`Edit dining time ${editingSlot.code}`}
        >
          <form onSubmit={handleUpdateSlot} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="edit-starts-at" className="app-label block text-ink-700 mb-1.5">
                  Start time
                </label>
                <input
                  id="edit-starts-at"
                  type="time"
                  value={editStartsAt}
                  onChange={(e) => setEditStartsAt(e.target.value)}
                  required
                  className="app-input w-full"
                />
              </div>
              <div>
                <label htmlFor="edit-ends-at" className="app-label block text-ink-700 mb-1.5">
                  End time
                </label>
                <input
                  id="edit-ends-at"
                  type="time"
                  value={editEndsAt}
                  onChange={(e) => setEditEndsAt(e.target.value)}
                  required
                  className="app-input w-full"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="editSlotActive"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-ink-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="editSlotActive" className="app-label text-ink-700">
                Open for reservations
              </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="site-button site-button-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingEdit}
                className="site-button site-button-primary disabled:opacity-50"
              >
                {isSubmittingEdit ? <LoadingSpinner size="sm" /> : "Save changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
