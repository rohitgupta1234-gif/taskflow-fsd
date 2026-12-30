import { Task, TaskFilters, TaskPayload, TaskStats } from '../types/task';

function resolveApiBase(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) {
    return '/api';
  }
  const normalized = configured.replace(/\/+$/, '');
  return normalized.endsWith('/api') ? normalized : `${normalized}/api`;
}

const API_BASE = resolveApiBase();

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {})
    },
    ...options
  });

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || !payload.success) {
    const firstValidationError = payload?.errors?.[0]?.message;
    const message =
      firstValidationError ??
      payload?.message ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload.data;
}

export async function fetchTasks(filters: TaskFilters): Promise<Task[]> {
  const params = new URLSearchParams();

  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.category !== 'All') params.set('category', filters.category);
  if (filters.priority !== 'All') params.set('priority', filters.priority);
  if (filters.status !== 'all') params.set('status', filters.status);
  params.set('sortBy', filters.sortBy);
  params.set('order', filters.order);

  const query = params.toString();
  return request<Task[]>(`/tasks${query ? `?${query}` : ''}`);
}

export async function fetchTaskStats(): Promise<TaskStats> {
  return request<TaskStats>('/tasks/stats');
}

export async function createTask(payload: TaskPayload): Promise<Task> {
  return request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function updateTask(id: string, payload: Partial<TaskPayload>): Promise<Task> {
  return request<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

export async function toggleTaskComplete(id: string, completed: boolean): Promise<Task> {
  return request<Task>(`/tasks/${encodeURIComponent(id)}/complete`, {
    method: 'PATCH',
    body: JSON.stringify({ completed })
  });
}

export async function deleteTask(id: string): Promise<{ id: string }> {
  return request<{ id: string }>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}
