import { formatSeats } from '../../utils/format.ts';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operationsApi } from '../../api/operations';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadError } from '../../components/ui/LoadError';
import type { Table, Area } from '../../types';
import {
  Plus,
  Users,
  Edit2,
  Lock,
  Unlock,
  Layers,
} from 'lucide-react';

export const TablesManagementPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState(false);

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
    setLoadError(false);
    try {
      const [tData, aData] = await Promise.all([
        operationsApi.getTables(),
        operationsApi.getAreas(),
      ]);
      setTables(tData);
      setAreas(aData);
      if (aData.length > 0 && !newTableAreaId) {
        setNewTableAreaId(aData[0].id);
      }
    } catch {
      setLoadError(true);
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
      toast.warning("Enter a table ID and choose a dining area.");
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
      toast.success(`Created table ${newTableId.toUpperCase()} successfully.`);
      setIsAddModalOpen(false);
      setNewTableId('');
      setNewTableName('');
      setNewTableCapacity(4);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t create the table. Please try again.");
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
      toast.success(`Updated table ${editingTable.id} successfully.`);
      setEditingTable(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t update the table. Please try again.");
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleToggleLock = async (table: Table) => {
    try {
      await operationsApi.updateTable(table.id, { active: !table.active });
      toast.success(`Table ${table.id} ${table.active ? 'deactivated' : 'reactivated'}.`);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "We couldn’t change the table’s availability. Please try again.");
    }
  };

  const getAreaName = (areaId: string) => {
    return areas.find((a) => a.id === areaId)?.name || areaId;
  };

  return (
    <div className="site-container app-content space-y-8">
      {/* Header */}
      <div className="app-page-header">
        <div>
          <h1 className="app-page-title">
            Tables
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/manager/areas"
            className="site-button site-button-secondary"
          >
            <Layers className="w-4 h-4 text-ink-500" />
            Manage dining areas
          </Link>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="site-button site-button-primary"
          >
            <Plus className="w-4 h-4" />
            Add table
          </button>
        </div>
      </div>

      {/* Tables Grid */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading tables…" className="py-20" />
      ) : loadError ? (
        <LoadError message="We couldn’t load tables and dining areas. Please try again." onRetry={fetchData} />
      ) : tables.length === 0 ? (
        <EmptyState icon={Layers} title="No tables" description="Add a table to start planning your restaurant’s seating." />
      ) : (
        <div className="app-catalog-grid">
          {tables.map((table) => (
            <div
              key={table.id}
              className={`app-panel p-6 flex flex-col justify-between ${
                table.active
                  ? 'border-ink-200'
                  : 'border-rose-200 bg-rose-50/20'
              }`}
            >
              <div>
                <div className="app-catalog-header">
                  <span className="tabular-nums text-sm font-semibold px-2.5 py-1 rounded-lg bg-ink-100 text-ink-800">
                    {table.id}
                  </span>
                  <button
                    onClick={() => handleToggleLock(table)}
                    className="site-button site-button-secondary site-button-compact"
                    title={table.active ? "Deactivate this table" : "Reactivate this table"}
                  >
                    {table.active ? (
                      <span className="flex items-center gap-1">
                        <Unlock className="w-3.5 h-3.5" /> Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> Inactive
                      </span>
                    )}
                  </button>
                </div>

                <h3 className="app-section-title text-ink-900">{table.name || table.id}</h3>
                <p className="text-sm text-ink-500 mt-0.5">
                  Dining area: <strong className="text-ink-700">{getAreaName(table.areaId)}</strong>
                </p>

                <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between text-sm text-ink-600">
                  <span className="flex items-center gap-1 font-semibold">
                    <Users className="w-4 h-4 text-brand-600" /> Capacity: {formatSeats(table.capacity)}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-ink-100 flex items-center justify-end">
                <button
                  onClick={() => openEditModal(table)}
                  className="site-button site-button-secondary"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit details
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
        title="Add table"
      >
        <form onSubmit={handleCreateTable} className="space-y-4">
          <div>
            <label htmlFor="new-table-id" className="app-label block text-ink-700 mb-1.5">
              Unique table ID <span className="text-rose-600">*</span>
            </label>
            <input
              id="new-table-id"
              type="text"
              value={newTableId}
              onChange={(e) => setNewTableId(e.target.value)}
              required
              placeholder="For example: T05, VIP01"
              className="app-input w-full"
            />
          </div>

          <div>
            <label htmlFor="new-table-name" className="app-label block text-ink-700 mb-1.5">
              Display name
            </label>
            <input
              id="new-table-name"
              type="text"
              value={newTableName}
              onChange={(e) => setNewTableName(e.target.value)}
              placeholder="For example: Window table 5"
              className="app-input w-full"
            />
          </div>

          <div>
            <label htmlFor="new-table-area-id" className="app-label block text-ink-700 mb-1.5">
              Dining area <span className="text-rose-600">*</span>
            </label>
            <select
              id="new-table-area-id"
              value={newTableAreaId}
              onChange={(e) => setNewTableAreaId(e.target.value)}
              required
              className="app-input w-full"
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (ID: {a.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="new-table-capacity" className="app-label block text-ink-700 mb-1.5">
              Seating capacity <span className="text-rose-600">*</span>
            </label>
            <input
              id="new-table-capacity"
              type="number"
              min="1"
              max="20"
              value={newTableCapacity}
              onChange={(e) => setNewTableCapacity(Number(e.target.value))}
              required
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
              {isSubmittingAdd ? <LoadingSpinner size="sm" /> : "Create table"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Table Modal */}
      {editingTable && (
        <Modal
          isOpen={true}
          onClose={() => setEditingTable(null)}
          title={`Edit table ${editingTable.id}`}
        >
          <form onSubmit={handleUpdateTable} className="space-y-4">
            <div>
              <label htmlFor="edit-name" className="app-label block text-ink-700 mb-1.5">
                Display name
              </label>
              <input
                id="edit-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="app-input w-full"
              />
            </div>

            <div>
              <label htmlFor="edit-area-id" className="app-label block text-ink-700 mb-1.5">
                Dining areas
              </label>
              <select
                id="edit-area-id"
                value={editAreaId}
                onChange={(e) => setEditAreaId(e.target.value)}
                className="app-input w-full"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-capacity" className="app-label block text-ink-700 mb-1.5">
                Seating capacity
              </label>
              <input
                id="edit-capacity"
                type="number"
                min="1"
                max="20"
                value={editCapacity}
                onChange={(e) => setEditCapacity(Number(e.target.value))}
                className="app-input w-full"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="editActive"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-ink-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="editActive" className="app-label text-ink-700">
                Available for service
              </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingTable(null)}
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

