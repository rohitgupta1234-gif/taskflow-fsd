import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { Theme } from '../hooks/useTheme';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenNewTask: () => void;
  onOpenSidebar: () => void;
}

export function Header({ theme, onToggleTheme, onOpenNewTask, onOpenSidebar }: HeaderProps) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="btn-icon mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="header-title">
          <h2>Dashboard</h2>
          <p>Organize your daily tasks, priorities, and deadlines</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="btn-icon"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <button type="button" className="btn btn-primary" onClick={onOpenNewTask}>
          <Plus size={18} />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
}
