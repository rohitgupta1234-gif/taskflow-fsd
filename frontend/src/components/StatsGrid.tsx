import { CheckCircle2, Clock, ListTodo, TrendingUp } from 'lucide-react';
import { TaskStats } from '../types/task';

interface StatsGridProps {
  stats: TaskStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <section className="stats-section" aria-label="Task statistics">
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value" data-testid="stat-total">
              {stats.total}
            </div>
          </div>
          <div className="stat-icon total" aria-hidden="true">
            <ListTodo size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Completed</div>
            <div className="stat-value" data-testid="stat-completed">
              {stats.completed}
            </div>
          </div>
          <div className="stat-icon completed" aria-hidden="true">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Pending</div>
            <div className="stat-value" data-testid="stat-pending">
              {stats.pending}
            </div>
          </div>
          <div className="stat-icon pending" aria-hidden="true">
            <Clock size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Completion Rate</div>
            <div className="stat-value" data-testid="stat-percentage">
              {stats.completionPercentage}%
            </div>
          </div>
          <div className="stat-icon progress" aria-hidden="true">
            <TrendingUp size={22} />
          </div>
        </div>
      </div>

      <div className="progress-card">
        <div className="progress-header">
          <span>Overall Task Progress</span>
          <span>
            {stats.completed} of {stats.total} completed ({stats.completionPercentage}%)
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={stats.completionPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion progress"
        >
          <div
            className="progress-fill"
            style={{ width: `${stats.completionPercentage}%` }}
          />
        </div>
      </div>
    </section>
  );
}
