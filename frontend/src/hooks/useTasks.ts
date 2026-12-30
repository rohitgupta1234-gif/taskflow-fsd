import { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  fetchTaskStats,
  toggleTaskComplete,
  updateTask
} from '../services/taskService';
import { Task, TaskFilters, TaskPayload, TaskStats } from '../types/task';

const INITIAL_STATS: TaskStats = {
  total: 0,
  completed: 0,
  pending: 0,
  completionPercentage: 0
};

export const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  category: 'All',
  priority: 'All',
  status: 'all',
  sortBy: 'createdAt',
  order: 'desc'
};

export function useTasks(onNotify: (type: 'success' | 'error' | 'info', msg: string) => void) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>(INITIAL_STATS);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (activeFilters: TaskFilters) => {
    setLoading(true);
    setError(null);
    try {
      const [taskList, taskStats] = await Promise.all([
        fetchTasks(activeFilters),
        fetchTaskStats()
      ]);
      setTasks(taskList);
      setStats(taskStats);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load tasks. Check that the backend server and MongoDB are running.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const debounce = window.setTimeout(() => {
      void loadData(filters);
    }, filters.search ? 200 : 0);
    return () => window.clearTimeout(debounce);
  }, [filters, loadData]);

  const refresh = useCallback(() => {
    void loadData(filters);
  }, [filters, loadData]);

  const addTask = useCallback(
    async (payload: TaskPayload): Promise<boolean> => {
      setSaving(true);
      try {
        await createTask(payload);
        onNotify('success', 'Task created successfully.');
        await loadData(filters);
        return true;
      } catch (err) {
        onNotify('error', err instanceof Error ? err.message : 'Failed to create task.');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [filters, loadData, onNotify]
  );

  const editTask = useCallback(
    async (id: string, payload: Partial<TaskPayload>): Promise<boolean> => {
      setSaving(true);
      try {
        await updateTask(id, payload);
        onNotify('success', 'Task updated successfully.');
        await loadData(filters);
        return true;
      } catch (err) {
        onNotify('error', err instanceof Error ? err.message : 'Failed to update task.');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [filters, loadData, onNotify]
  );

  const toggleComplete = useCallback(
    async (task: Task): Promise<void> => {
      try {
        const updated = await toggleTaskComplete(task.id, !task.completed);
        onNotify(
          'success',
          updated.completed ? 'Task marked as completed.' : 'Task marked as pending.'
        );
        await loadData(filters);
      } catch (err) {
        onNotify('error', err instanceof Error ? err.message : 'Failed to update task status.');
      }
    },
    [filters, loadData, onNotify]
  );

  const removeTask = useCallback(
    async (id: string): Promise<boolean> => {
      setSaving(true);
      try {
        await deleteTask(id);
        onNotify('success', 'Task deleted successfully.');
        await loadData(filters);
        return true;
      } catch (err) {
        onNotify('error', err instanceof Error ? err.message : 'Failed to delete task.');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [filters, loadData, onNotify]
  );

  return {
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
  };
}
