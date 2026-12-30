import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  Task,
  TaskCategory,
  TaskPayload,
  TaskPriority
} from '../types/task';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: TaskPayload) => Promise<boolean>;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function TaskFormModal({
  isOpen,
  editingTask,
  saving,
  onClose,
  onSubmit
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [dueDate, setDueDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [titleError, setTitleError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setDueDate(toDateInputValue(editingTask.dueDate));
      setCompleted(editingTask.completed);
    } else {
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setCategory('Work');
      setDueDate('');
      setCompleted(false);
    }
    setTitleError('');
  }, [isOpen, editingTask]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('Task title is required.');
      return;
    }
    if (trimmedTitle.length > 120) {
      setTitleError('Task title must be at most 120 characters.');
      return;
    }

    const ok = await onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      category,
      dueDate: dueDate ? new Date(`${dueDate}T00:00:00.000Z`).toISOString() : null,
      completed
    });

    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="task-modal-title">{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="task-title">Title *</label>
              <input
                id="task-title"
                type="text"
                className="form-control"
                placeholder="e.g., Finish MongoDB documentation"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError('');
                }}
                maxLength={120}
                autoFocus
              />
              {titleError && <span className="form-error">{titleError}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                className="form-control"
                placeholder="Add helpful notes or details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={1000}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  className="form-control"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                >
                  {TASK_PRIORITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="task-category">Category</label>
                <select
                  id="task-category"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                >
                  {TASK_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="task-due-date">Due Date (optional)</label>
              <input
                id="task-due-date"
                type="date"
                className="form-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {editingTask && (
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                />
                <span>Mark this task as completed</span>
              </label>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
