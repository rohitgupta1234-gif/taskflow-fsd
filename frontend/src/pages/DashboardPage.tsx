import { useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';
import { StatsGrid } from '../components/StatsGrid';
import { TaskCard } from '../components/TaskCard';
import { TaskFormModal } from '../components/TaskFormModal';
import { TaskTable } from '../components/TaskTable';
import { ToastContainer } from '../components/ToastContainer';
import { DEFAULT_FILTERS, useTasks } from '../hooks/useTasks';
import { useTheme } from '../hooks/useTheme';
import { useToasts } from '../hooks/useToasts';
import { Task, TaskFilters, TaskPayload, ViewMode } from '../types/task';

export function DashboardPage() {
  const { theme, toggleTheme } = useTheme();
  const { toasts, addToast, dismissToast } = useToasts();
  const {
    tasks,
    stats,
    filters,
    setFilters,
    loading,
    saving,
    error,
    refresh,
    addTask,
    editTask,
    toggleComplete,
    removeTask
  } = useTasks(addToast);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const hasFilters =
    filters.search !== '' ||
    filters.category !== 'All' ||
    filters.priority !== 'All' ||
    filters.status !== 'all';

  const updateFilters = (patch: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload: TaskPayload): Promise<boolean> => {
    if (editingTask) {
      return editTask(editingTask.id, payload);
    }
    return addTask(payload);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    const deleted = await removeTask(deletingTask.id);
    if (deleted) {
      setDeletingTask(null);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeStatus={filters.status}
        activeCategory={filters.category}
        stats={stats}
        onSelectStatus={(status) => updateFilters({ status })}
        onSelectCategory={(category) => updateFilters({ category })}
      />

      <div className="main-area">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenNewTask={handleOpenCreate}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="content-wrapper">
          <StatsGrid stats={stats} />

          <FilterBar
            filters={filters}
            viewMode={viewMode}
            onChangeFilters={updateFilters}
            onResetFilters={resetFilters}
            onChangeViewMode={setViewMode}
          />

          {error && (
            <div className="error-banner" role="alert">
              <div className="error-banner-content">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button type="button" className="btn btn-secondary" onClick={refresh}>
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="state-card" aria-busy="true">
              <div className="spinner" />
              <p>Loading your tasks from MongoDB...</p>
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState
              hasFilters={hasFilters}
              onResetFilters={resetFilters}
              onCreateTask={handleOpenCreate}
            />
          ) : viewMode === 'cards' ? (
            <section className="tasks-grid" aria-label="Tasks list">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleComplete={toggleComplete}
                  onEdit={handleOpenEdit}
                  onDelete={setDeletingTask}
                />
              ))}
            </section>
          ) : (
            <TaskTable
              tasks={tasks}
              onToggleComplete={toggleComplete}
              onEdit={handleOpenEdit}
              onDelete={setDeletingTask}
            />
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={formOpen}
        editingTask={editingTask}
        saving={saving}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal
        task={deletingTask}
        deleting={saving}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
