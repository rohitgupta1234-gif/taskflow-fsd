import {
  Briefcase,
  CheckCircle2,
  Clock,
  FolderOpen,
  GraduationCap,
  Layers,
  ListChecks,
  User
} from 'lucide-react';
import { TASK_CATEGORIES, TaskCategory, TaskStats, TaskStatusFilter } from '../types/task';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeStatus: TaskStatusFilter;
  activeCategory: TaskCategory | 'All';
  stats: TaskStats;
  onSelectStatus: (status: TaskStatusFilter) => void;
  onSelectCategory: (category: TaskCategory | 'All') => void;
}

function getCategoryIcon(category: TaskCategory) {
  switch (category) {
    case 'Study':
      return <GraduationCap size={18} />;
    case 'Work':
      return <Briefcase size={18} />;
    case 'Personal':
      return <User size={18} />;
    default:
      return <FolderOpen size={18} />;
  }
}

export function Sidebar({
  isOpen,
  onClose,
  activeStatus,
  activeCategory,
  stats,
  onSelectStatus,
  onSelectCategory
}: SidebarProps) {
  const handleStatusClick = (status: TaskStatusFilter) => {
    onSelectStatus(status);
    onClose();
  };

  const handleCategoryClick = (category: TaskCategory | 'All') => {
    onSelectCategory(category);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Task navigation">
        <div className="sidebar-brand">
          <div className="brand-icon" aria-hidden="true">
            <ListChecks size={22} />
          </div>
          <div className="brand-text">
            <h1>TaskFlow</h1>
            <span>Personal Task Manager</span>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Overview</div>
          <nav className="sidebar-nav">
            <button
              type="button"
              className={`nav-item ${activeStatus === 'all' && activeCategory === 'All' ? 'active' : ''}`}
              onClick={() => {
                onSelectCategory('All');
                handleStatusClick('all');
              }}
            >
              <Layers size={18} />
              <span>All Tasks</span>
              <span className="nav-count">{stats.total}</span>
            </button>
            <button
              type="button"
              className={`nav-item ${activeStatus === 'pending' ? 'active' : ''}`}
              onClick={() => handleStatusClick('pending')}
            >
              <Clock size={18} />
              <span>Pending</span>
              <span className="nav-count">{stats.pending}</span>
            </button>
            <button
              type="button"
              className={`nav-item ${activeStatus === 'completed' ? 'active' : ''}`}
              onClick={() => handleStatusClick('completed')}
            >
              <CheckCircle2 size={18} />
              <span>Completed</span>
              <span className="nav-count">{stats.completed}</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Categories</div>
          <nav className="sidebar-nav">
            <button
              type="button"
              className={`nav-item ${activeCategory === 'All' ? 'active' : ''}`}
              onClick={() => handleCategoryClick('All')}
            >
              <Layers size={18} />
              <span>All Categories</span>
            </button>
            {TASK_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`nav-item ${activeCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryClick(category)}
              >
                {getCategoryIcon(category)}
                <span>{category}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div>Local MongoDB Storage</div>
          <div>Progress: {stats.completionPercentage}% complete</div>
        </div>
      </aside>
    </>
  );
}
