import { LayoutGrid, Search, Table } from 'lucide-react';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TaskCategory,
  TaskFilters,
  TaskPriority,
  TaskSortBy,
  TaskStatusFilter,
  ViewMode
} from '../types/task';

interface FilterBarProps {
  filters: TaskFilters;
  viewMode: ViewMode;
  onChangeFilters: (next: Partial<TaskFilters>) => void;
  onResetFilters: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export function FilterBar({
  filters,
  viewMode,
  onChangeFilters,
  onResetFilters,
  onChangeViewMode
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.category !== 'All' ||
    filters.priority !== 'All' ||
    filters.status !== 'all';

  return (
    <section className="filter-bar" aria-label="Search and filter tasks">
      <div className="search-box">
        <Search size={16} className="search-icon" aria-hidden="true" />
        <input
          type="search"
          className="search-input"
          placeholder="Search tasks by title..."
          value={filters.search}
          onChange={(e) => onChangeFilters({ search: e.target.value })}
          aria-label="Search tasks by title"
        />
      </div>

      <div className="filter-controls">
        <select
          className="filter-select"
          value={filters.category}
          onChange={(e) =>
            onChangeFilters({ category: e.target.value as TaskCategory | 'All' })
          }
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {TASK_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.priority}
          onChange={(e) =>
            onChangeFilters({ priority: e.target.value as TaskPriority | 'All' })
          }
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.status}
          onChange={(e) =>
            onChangeFilters({ status: e.target.value as TaskStatusFilter })
          }
          aria-label="Filter by status"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>

        <select
          className="filter-select"
          value={`${filters.sortBy}:${filters.order}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split(':') as [TaskSortBy, 'asc' | 'desc'];
            onChangeFilters({ sortBy, order });
          }}
          aria-label="Sort tasks"
        >
          <option value="createdAt:desc">Newest Created</option>
          <option value="createdAt:asc">Oldest Created</option>
          <option value="dueDate:asc">Due Date (Earliest)</option>
          <option value="dueDate:desc">Due Date (Latest)</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Clear
          </button>
        )}

        <div className="view-toggle" role="group" aria-label="Task view mode">
          <button
            type="button"
            className={viewMode === 'cards' ? 'active' : ''}
            onClick={() => onChangeViewMode('cards')}
            title="Card view"
            aria-label="Card view"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            type="button"
            className={viewMode === 'table' ? 'active' : ''}
            onClick={() => onChangeViewMode('table')}
            title="Table view"
            aria-label="Table view"
          >
            <Table size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
