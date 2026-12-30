import { ClipboardList, Plus } from 'lucide-react';

interface EmptyStateProps {
  hasFilters: boolean;
  onResetFilters: () => void;
  onCreateTask: () => void;
}

export function EmptyState({ hasFilters, onResetFilters, onCreateTask }: EmptyStateProps) {
  return (
    <div className="state-card">
      <ClipboardList size={42} strokeWidth={1.5} />
      <h3>{hasFilters ? 'No matching tasks found' : 'No tasks yet'}</h3>
      <p>
        {hasFilters
          ? 'Try changing your search term or clearing the active filters.'
          : 'Create your first task to start organizing your work, study, and personal goals.'}
      </p>
      {hasFilters ? (
        <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
          Reset Filters
        </button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={onCreateTask}>
          <Plus size={16} />
          <span>Create Task</span>
        </button>
      )}
    </div>
  );
}
