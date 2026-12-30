import { Check, Pencil, Trash2 } from 'lucide-react';
import { Task } from '../types/task';

interface TaskTableProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function TaskTable({ tasks, onToggleComplete, onEdit, onDelete }: TaskTableProps) {
  return (
    <div className="table-container">
      <table className="task-table">
        <thead>
          <tr>
            <th style={{ width: '48px' }}>Done</th>
            <th>Task</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Due Date</th>
            <th style={{ width: '100px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className={task.completed ? 'completed' : ''}>
              <td>
                <button
                  type="button"
                  className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                  onClick={() => onToggleComplete(task)}
                  aria-label={
                    task.completed
                      ? `Mark "${task.title}" as pending`
                      : `Mark "${task.title}" as completed`
                  }
                >
                  {task.completed && <Check size={14} strokeWidth={3} />}
                </button>
              </td>
              <td>
                <div className="table-task-title">{task.title}</div>
                {task.description && (
                  <div className="table-task-desc">{task.description}</div>
                )}
              </td>
              <td>
                <span className="badge badge-category">{task.category}</span>
              </td>
              <td>
                <span className={`badge badge-priority-${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>
              </td>
              <td>
                <span
                  className={`badge ${
                    task.completed ? 'badge-status-completed' : 'badge-status-pending'
                  }`}
                >
                  {task.completed ? 'Completed' : 'Pending'}
                </span>
              </td>
              <td>{formatDate(task.dueDate)}</td>
              <td>
                <div className="task-actions">
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit "${task.title}"`}
                    title="Edit task"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => onDelete(task)}
                    aria-label={`Delete "${task.title}"`}
                    title="Delete task"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
