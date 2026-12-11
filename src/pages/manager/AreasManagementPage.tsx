import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadError } from '../../components/ui/LoadError';
import type { Area } from '../../types';
import { Plus, Edit2, Grid3X3 } from 'lucide-react';

export const AreasManagementPage: React.FC = () => {
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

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
    setLoadError(false);
    try {
      const data = await operationsApi.getAreas();
      setAreas(data);
    } catch {
      setLoadError(true);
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
      toast.warning("Enter an area ID and name.");
      return;
    }

    setIsSubmittingAdd(true);
    try {
      await operationsApi.createArea({
        id: newAreaId.trim().toLowerCase(),
        name: newAreaName.trim(),
        active: true,
      });
      toast.success(`Added dining area ${newAreaName.trim()}!`);
      setIsAddModalOpen(false);
      setNewAreaId('');
      setNewAreaName('');
      fetchAreas();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t add the dining area. Please try again.");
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
      toast.success(`Updated dining area ${editingArea.id} successfully.`);
      setEditingArea(null);
      fetchAreas();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update the dining area. Please try again.");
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
            Dining areas
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/manager/tables"
            className="site-button site-button-secondary"
          >
            <Grid3X3 className="w-4 h-4 text-ink-500" />
            Manage tables
          </Link>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="site-button site-button-primary"
          >
            <Plus className="w-4 h-4" />
            Add dining area
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading dining areas…" className="py-20" />
      ) : loadError ? (
        <LoadError message="We couldn’t load dining areas. Please try again." onRetry={fetchAreas} />
      ) : areas.length === 0 ? (
        <EmptyState icon={Grid3X3} title="No dining areas" description="Add a dining area before organising your tables." />
      ) : (
        <div className="app-catalog-grid">
          {areas.map((area) => (
            <div
              key={area.id}
              className="app-panel p-6 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="app-catalog-header">
                  <h3 className="app-section-title text-ink-900">{area.name}</h3>
                  <span
                    className={`inline-flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-full ${
                      area.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {area.active ? "Active" : "Inactive"}
                  </span>
                </div>

              </div>

              <div className="mt-6 pt-3 border-t border-ink-100 flex items-center justify-end">
                <button
                  onClick={() => openEditModal(area)}
                  className="site-button site-button-secondary"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit details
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
        title="Add dining area"
      >
        <form onSubmit={handleCreateArea} className="space-y-4">
          <div>
            <label htmlFor="new-area-id" className="app-label block text-ink-700 mb-1.5">
              Area ID <span className="text-rose-600">*</span>
            </label>
            <input
              id="new-area-id"
              type="text"
              value={newAreaId}
              onChange={(e) => setNewAreaId(e.target.value)}
              required
              placeholder="For example: terrace, rooftop, vip"
              className="app-input w-full"
            />
          </div>

          <div>
            <label htmlFor="new-area-name" className="app-label block text-ink-700 mb-1.5">
              Area name <span className="text-rose-600">*</span>
            </label>
            <input
              id="new-area-name"
              type="text"
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              required
              placeholder="For example: Rooftop terrace"
              className="app-input w-full"
            />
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
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : "Create area"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      {editingArea && (
        <Modal
          isOpen={true}
          onClose={() => setEditingArea(null)}
          title={`Edit dining area ${editingArea.id}`}
        >
          <form onSubmit={handleUpdateArea} className="space-y-4">
            <div>
              <label htmlFor="edit-name" className="app-label block text-ink-700 mb-1.5">
                Area name
              </label>
              <input
                id="edit-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="app-input w-full"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="editAreaActive"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-ink-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="editAreaActive" className="app-label text-ink-700">
                Open for service
              </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingArea(null)}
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

