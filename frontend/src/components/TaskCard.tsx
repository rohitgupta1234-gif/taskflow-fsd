import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { Task } from '../types/task';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function formatDueDate(value: string | null): { label: string; overdue: boolean } {
  if (!value) {
    return { label: 'No due date', overdue: false };
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { label: 'No due date', overdue: false };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(date);
  due.setHours(0, 0, 0, 0);

  return {
    label: date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }),
    overdue: due.getTime() < today.getTime()
  };
}

export function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const due = formatDueDate(task.dueDate);
  const isOverdue = due.overdue && !task.completed;

  return (
    <article className={`task-card ${task.completed ? 'completed' : ''}`}>
      <div className="task-card-header">
        <button
          type="button"
          className={`task-checkbox ${task.completed ? 'checked' : ''}`}
          onClick={() => onToggleComplete(task)}
          aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
          aria-pressed={task.completed}
        >
          {task.completed && <Check size={14} strokeWidth={3} />}
        </button>
        <div className="task-title-wrap">
          <h3 className="task-title">{task.title}</h3>
        </div>
      </div>

      {task.description ? (
        <p className="task-description">{task.description}</p>
      ) : (
        <p className="task-description" style={{ opacity: 0.6, fontStyle: 'italic' }}>
          No description provided.
        </p>
      )}

      <div className="task-meta">
        <span className={`badge badge-priority-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
        <span className="badge badge-category">{task.category}</span>
        <span
          className={`badge ${
            task.completed ? 'badge-status-completed' : 'badge-status-pending'
          }`}
        >
          {task.completed ? 'Completed' : 'Pending'}
        </span>
      </div>

      <div className="task-card-footer">
        <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
          <Calendar size={14} />
          <span>{isOverdue ? `Overdue · ${due.label}` : due.label}</span>
        </span>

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
      </div>
    </article>
  );
}
