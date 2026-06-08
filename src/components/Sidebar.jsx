import { useApp } from '../context/AppContext';
import { SparklesIcon, HomeIcon, TasksIcon, NotesIcon, FinanceIcon, HealthIcon } from './Icons';

export default function Sidebar({ currentView, setView }) {
  const { logoutUser, currentUser } = useApp();
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <HomeIcon size={18} /> },
    { id: 'goals_tasks', label: 'Goals & Tasks', icon: <TasksIcon size={18} /> },
    { id: 'notes', label: 'Notes', icon: <NotesIcon size={18} /> },
    { id: 'finance', label: 'Finance', icon: <FinanceIcon size={18} /> },
    { id: 'health_habits', label: 'Habits & Health', icon: <HealthIcon size={18} /> }
  ];

  return (
    <aside className="sidebar">
      <div className="logo-container">
        <SparklesIcon size={24} style={{ color: 'var(--accent-purple)' }} />
        <span className="logo-text">Nexus OS</span>
      </div>

      <nav className="nav-links">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-button ${currentView === item.id ? 'active' : ''}`}
            onClick={() => setView(item.id)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {currentUser && (
          <button
            onClick={logoutUser}
            className="btn btn-secondary"
            style={{
              width: '100%',
              padding: '0.45rem',
              fontSize: '0.8rem',
              justifyContent: 'center',
              background: 'rgba(244, 63, 94, 0.05)',
              borderColor: 'rgba(244, 63, 94, 0.2)',
              color: 'var(--accent-rose)'
            }}
          >
            Log Out ({currentUser.username})
          </button>
        )}
        <div>
          <p>Nexus OS v1.0.0</p>
          <p style={{ marginTop: '0.25rem', opacity: 0.7 }}>Personal Operating System</p>
        </div>
      </div>
    </aside>
  );
}
