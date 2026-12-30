import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { Task, TaskStats } from '../types/task';

const sampleTasks: Task[] = [
  {
    id: '507f1f77bcf86cd799439011',
    _id: '507f1f77bcf86cd799439011',
    title: 'Prepare MongoDB slides',
    description: 'Cover Mongoose schemas and indexes',
    priority: 'High',
    category: 'Study',
    dueDate: '2027-01-15T00:00:00.000Z',
    completed: false,
    createdAt: '2026-12-30T08:00:00.000Z',
    updatedAt: '2026-12-30T08:00:00.000Z'
  },
  {
    id: '507f1f77bcf86cd799439012',
    _id: '507f1f77bcf86cd799439012',
    title: 'Buy groceries',
    description: 'Milk, bread, and fruit',
    priority: 'Low',
    category: 'Personal',
    dueDate: null,
    completed: true,
    createdAt: '2026-12-29T08:00:00.000Z',
    updatedAt: '2026-12-29T09:00:00.000Z'
  }
];

const sampleStats: TaskStats = {
  total: 2,
  completed: 1,
  pending: 1,
  completionPercentage: 50
};

function mockFetch(tasks = sampleTasks, stats = sampleStats) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes('/api/tasks/stats')) {
      return new Response(JSON.stringify({ success: true, data: stats }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({ success: true, count: tasks.length, data: tasks }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  });
}

describe('TaskFlow Frontend Dashboard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders dashboard statistics and loaded tasks', async () => {
    mockFetch();
    render(<App />);

    expect(await screen.findByText('Prepare MongoDB slides')).toBeInTheDocument();
    expect(screen.getByText('Buy groceries')).toBeInTheDocument();

    expect(screen.getByTestId('stat-total')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-pending')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-percentage')).toHaveTextContent('50%');
  });

  it('switches between card view and table view', async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Prepare MongoDB slides');
    await user.click(screen.getByRole('button', { name: /table view/i }));

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Prepare MongoDB slides')).toBeInTheDocument();
  });

  it('opens the create task modal and validates empty title', async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Prepare MongoDB slides');
    await user.click(screen.getByRole('button', { name: /new task/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(screen.getByText('Task title is required.')).toBeInTheDocument();
  });

  it('shows empty state when there are no tasks', async () => {
    mockFetch([], { total: 0, completed: 0, pending: 0, completionPercentage: 0 });
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No tasks yet')).toBeInTheDocument();
    });
  });

  it('opens confirmation modal before deleting a task', async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Prepare MongoDB slides');
    await user.click(screen.getByRole('button', { name: /delete "prepare mongodb slides"/i }));

    expect(screen.getByText(/permanently delete/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });
});
