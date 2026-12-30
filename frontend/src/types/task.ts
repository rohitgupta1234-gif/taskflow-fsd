export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_CATEGORIES = ['Study', 'Work', 'Personal', 'Other'] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export type TaskStatusFilter = 'all' | 'pending' | 'completed';
export type TaskSortBy = 'createdAt' | 'dueDate';
export type SortOrder = 'asc' | 'desc';
export type ViewMode = 'cards' | 'table';

export interface Task {
  id: string;
  _id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  completionPercentage: number;
}

export interface TaskPayload {
  title: string;
  description?: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate?: string | null;
  completed?: boolean;
}

export interface TaskFilters {
  search: string;
  category: TaskCategory | 'All';
  priority: TaskPriority | 'All';
  status: TaskStatusFilter;
  sortBy: TaskSortBy;
  order: SortOrder;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
