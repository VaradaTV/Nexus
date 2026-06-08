import { useApp } from '../context/AppContext';
import DashboardCharts from '../components/DashboardCharts';
import { TasksIcon, GoalsIcon, FinanceIcon, HealthIcon, CheckIcon } from '../components/Icons';

export default function Dashboard() {
  const {
    currentUser,
    tasks,
    goals,
    habits,
    toggleTask,
    toggleHabit,
    getGoalProgress,
    getHealthScoreForDate,
    getMonthlyNetStats,
    theme,
    toggleTheme,
    displayCurrency,
    getCurrencySymbol
  } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const symbol = getCurrencySymbol(displayCurrency);

  // 1. Task Completion % (Tasks due today)
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr);
  const totalTodayTasks = todayTasks.length;
  const completedTodayTasks = todayTasks.filter((t) => t.completed).length;
  const taskCompletionRate = totalTodayTasks > 0
    ? Math.round((completedTodayTasks / totalTodayTasks) * 100)
    : 100; // default to 100% if no tasks are due

  // 2. Active Goals progress
  const activeGoals = goals.filter((g) => g.status === 'Active');
  const activeGoalsProgress = activeGoals.length > 0
    ? Math.round(
        activeGoals.reduce((sum, g) => sum + getGoalProgress(g.id), 0) / activeGoals.length
      )
    : 0;

  // 3. Monthly savings rate
  const financeStats = getMonthlyNetStats();

  // 4. Today's Health Score
  const healthScore = getHealthScoreForDate(todayStr);


  // 6. Dues & Reminders (Incomplete tasks due today or in the past)
  const dues = tasks
    .filter((t) => !t.completed && t.dueDate && t.dueDate <= todayStr)
    .map((t) => ({
      ...t,
      isOverdue: t.dueDate < todayStr
    }))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div className="dashboard-view">
      
      {/* Header section with Casing & Theme Switcher */}
      <div className="page-title-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">
            Welcome back, {currentUser?.username || 'user'}
          </h1>
          <p className="page-subtitle">
            Your world, perfectly connected.
          </p>
        </div>
        
        {/* Light theme toggle - Toggle Button Only */}
        <button
          onClick={toggleTheme}
          className="btn btn-secondary"
          style={{
            padding: 0,
            borderRadius: '50%',
            width: '38px',
            height: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: '1px solid var(--border-color)',
            fontSize: '1.1rem'
          }}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="metrics-grid">
        <div className="glass-panel metric-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-30px',
            right: '-30px',
            width: '90px',
            height: '90px',
            background: 'radial-gradient(circle, var(--accent-purple-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <div className="metric-info" style={{ zIndex: 1 }}>
            <h3>Daily Tasks Completion</h3>
            <div className="metric-value">{taskCompletionRate}%</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {completedTodayTasks}/{totalTodayTasks} due today
            </div>
          </div>
          <div className="metric-icon-box metric-purple" style={{ zIndex: 1 }}>
            <TasksIcon size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-30px',
            right: '-30px',
            width: '90px',
            height: '90px',
            background: 'radial-gradient(circle, var(--accent-cyan-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <div className="metric-info" style={{ zIndex: 1 }}>
            <h3>Active Goals Progress</h3>
            <div className="metric-value">{activeGoalsProgress}%</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {activeGoals.length} high-level objectives
            </div>
          </div>
          <div className="metric-icon-box metric-cyan" style={{ zIndex: 1 }}>
            <GoalsIcon size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-30px',
            right: '-30px',
            width: '90px',
            height: '90px',
            background: 'radial-gradient(circle, var(--accent-emerald-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <div className="metric-info" style={{ zIndex: 1 }}>
            <h3>Monthly Savings Rate</h3>
            <div className="metric-value">{financeStats.savingsRate}%</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Saved {symbol}{(financeStats.income - financeStats.expenses).toFixed(0)} of {symbol}{financeStats.income.toFixed(0)}
            </div>
          </div>
          <div className="metric-icon-box metric-emerald" style={{ zIndex: 1 }}>
            <FinanceIcon size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-30px',
            right: '-30px',
            width: '90px',
            height: '90px',
            background: 'radial-gradient(circle, var(--accent-rose-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <div className="metric-info" style={{ zIndex: 1 }}>
            <h3>Today's Health Score</h3>
            <div className="metric-value">{healthScore}/100</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Composite score of habits & mood
            </div>
          </div>
          <div className="metric-icon-box metric-rose" style={{ zIndex: 1 }}>
            <HealthIcon size={22} />
          </div>
        </div>
      </div>

      {/* Dues & Reminders Alert Widget */}
      <div className="glass-panel dues-reminders-card" style={{
        marginBottom: '2rem',
        border: dues.length > 0 ? '1px solid rgba(244, 63, 94, 0.2)' : '1px solid var(--border-color)',
        background: dues.length > 0 ? 'rgba(244, 63, 94, 0.02)' : 'rgba(255, 255, 255, 0.01)',
        transition: 'all 0.3s'
      }}>
        <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: dues.length > 0 ? 'var(--accent-rose)' : 'var(--text-primary)' }}>
          🔔 Overdue Dues & Reminders
        </h3>
        
        {dues.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {dues.map((item) => (
              <div
                key={item.id}
                className={`dues-row-card ${item.isOverdue ? 'overdue' : 'due-today'}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <button
                    className="custom-checkbox"
                    onClick={() => toggleTask(item.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <CheckIcon size={12} />
                  </button>
                  <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.title}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    fontSize: '0.7rem',
                    background: item.isOverdue ? 'rgba(244, 63, 94, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                    color: item.isOverdue ? 'var(--accent-rose)' : 'var(--accent-amber)',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '4px',
                    fontWeight: 600
                  }}>
                    {item.isOverdue ? 'OVERDUE' : 'DUE TODAY'}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem 0', fontSize: '0.875rem' }}>
            🎉 No outstanding dues! You are completely caught up.
          </div>
        )}
      </div>

      {/* SVGs Dashboard Charts */}
      <DashboardCharts />

      {/* Bottom Row Details */}
      <div className="dashboard-details-row" style={{ gridTemplateColumns: '1fr' }}>
        {/* Quick Habit Check-in */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="chart-header" style={{ marginBottom: '1.25rem' }}>
            <h3>Habits Check-in</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, justifyContent: 'center' }}>
            {habits.map((h) => {
              const checked = !!h.history[todayStr];
              return (
                <button
                  key={h.id}
                  onClick={() => toggleHabit(h.id, todayStr)}
                  className={`dashboard-habit-btn ${checked ? 'checked' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: checked ? 'var(--accent-emerald-glow)' : 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid',
                    borderColor: checked ? 'var(--accent-emerald)' : 'var(--border-color)',
                    color: checked ? '#a7f3d0' : 'var(--text-primary)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    outline: 'none'
                  }}
                >
                  <span>{h.name}</span>
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: checked ? 'var(--accent-emerald)' : 'transparent',
                      border: '2px solid',
                      borderColor: checked ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      transition: 'all 0.2s'
                    }}
                  >
                    {checked && <CheckIcon size={12} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
