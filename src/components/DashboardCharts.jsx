import { useApp } from '../context/AppContext';
import { EXCHANGE_RATES } from '../utils/financeHelpers';

// Helper to get date labels and calculate data for the last 7 days
const getWeeklyData = (tasks, getHealthScoreForDate) => {
  const list = [];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = days[d.getDay()];

    // Task completion % for that day
    const tasksDueThisDay = tasks.filter(t => t.dueDate === dateStr);
    let taskPct;
    if (tasksDueThisDay.length > 0) {
      const completed = tasksDueThisDay.filter(t => t.completed).length;
      taskPct = Math.round((completed / tasksDueThisDay.length) * 100);
    } else {
      taskPct = 100;
    }

    const health = getHealthScoreForDate(dateStr);

    list.push({
      dateStr,
      label: dayName,
      healthScore: health,
      taskPct
    });
  }
  return list;
};

// Helper to aggregate finances for the last 3 calendar months converted to displayCurrency
const getCashFlowData = (finances, displayCurrency) => {
  const list = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const convertToDisplayCurrency = (amount, cur = 'USD') => {
    const usdAmount = amount * (EXCHANGE_RATES[cur] || 1.0);
    const rate = EXCHANGE_RATES[displayCurrency] || 1.0;
    return usdAmount / rate;
  };

  for (let i = 2; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthIndex = d.getMonth();
    const year = d.getFullYear();
    const monthLabel = monthNames[monthIndex];

    // Filter finances in this month and year
    const monthlyItems = finances.filter(f => {
      const fDate = new Date(f.date);
      return fDate.getMonth() === monthIndex && fDate.getFullYear() === year;
    });

    const income = monthlyItems
      .filter(f => f.type === 'Income')
      .reduce((sum, f) => sum + convertToDisplayCurrency(f.amount, f.currency || 'USD'), 0);

    const expense = monthlyItems
      .filter(f => f.type === 'Expense')
      .reduce((sum, f) => sum + convertToDisplayCurrency(f.amount, f.currency || 'USD'), 0);

    const investment = monthlyItems
      .filter(f => f.type === 'Investment')
      .reduce((sum, f) => sum + convertToDisplayCurrency(f.amount, f.currency || 'USD'), 0);

    list.push({
      label: `${monthLabel}`,
      income,
      expense,
      investment
    });
  }
  return list;
};

export default function DashboardCharts() {
  const { tasks, finances, getHealthScoreForDate, displayCurrency, getCurrencySymbol } = useApp();

  const weeklyData = getWeeklyData(tasks, getHealthScoreForDate);
  const cashFlowData = getCashFlowData(finances, displayCurrency);
  const symbol = getCurrencySymbol(displayCurrency);
  const rate = EXCHANGE_RATES[displayCurrency] || 1.0;

  // SVG dimensions
  const width = 500;
  const height = 200;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // --- WEEKLY TRENDS (LINE CHART) ---
  const linePointsHealth = weeklyData.map((d, i) => {
    const x = paddingLeft + (i / (weeklyData.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - (d.healthScore / 100) * chartHeight;
    return { x, y };
  });

  const linePointsTasks = weeklyData.map((d, i) => {
    const x = paddingLeft + (i / (weeklyData.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - (d.taskPct / 100) * chartHeight;
    return { x, y };
  });

  const generatePath = (points) => {
    if (points.length === 0) return '';
    return points.reduce((path, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
    }, '');
  };

  const generateAreaPath = (points) => {
    if (points.length === 0) return '';
    const first = points[0];
    const last = points[points.length - 1];
    const basePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const yBottom = paddingTop + chartHeight;
    return `${basePath} L ${last.x} ${yBottom} L ${first.x} ${yBottom} Z`;
  };

  // --- MONTHLY CASH FLOW (BAR CHART) ---
  const maxFinanceValue = Math.max(
    ...cashFlowData.map(d => Math.max(d.income, d.expense, d.investment)),
    1000 / rate // dynamic default minimum ceiling
  );

  return (
    <div className="charts-grid">
      {/* Chart 1: Weekly Trends */}
      <div className="glass-panel">
        <div className="chart-header">
          <h3>Health vs. Productivity</h3>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--accent-cyan)' }} />
              Health Score
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--accent-purple)' }} />
              Tasks Completed %
            </div>
          </div>
        </div>

        <div className="svg-chart-container" style={{ position: 'relative' }}>
          {tasks.length === 0 && weeklyData.every(d => d.healthScore === 25) ? (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', zIndex: 5, background: 'rgba(7, 10, 19, 0.6)', borderRadius: '12px' }}>
              📊 Complete tasks and check habits to view trends
            </div>
          ) : null}
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
            <defs>
              <linearGradient id="cyan-glow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="purple-glow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="emerald-bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-emerald)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-emerald)" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="rose-bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-rose)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-rose)" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="amber-bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-amber)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-amber)" stopOpacity="0.4" />
              </linearGradient>

              {/* Glow Filters for Lines */}
              <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-purple" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Gridlines */}
            {[0, 25, 50, 75, 100].map((val) => {
              const y = paddingTop + chartHeight - (val / 100) * chartHeight;
              return (
                <g key={val}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={width - paddingRight}
                    y2={y}
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingLeft - 10}
                    y={y + 4}
                    fill="var(--text-secondary)"
                    fontSize="10"
                    textAnchor="end"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            {/* X Axis Labels */}
            {weeklyData.map((d, i) => {
              const x = paddingLeft + (i / (weeklyData.length - 1)) * chartWidth;
              return (
                <text
                  key={i}
                  x={x}
                  y={height - 10}
                  fill="var(--text-secondary)"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {d.label}
                </text>
              );
            })}

            {/* Gradient Area Fills */}
            {linePointsHealth.length > 0 && (
              <path
                d={generateAreaPath(linePointsHealth)}
                fill="url(#cyan-glow)"
              />
            )}
            {linePointsTasks.length > 0 && (
              <path
                d={generateAreaPath(linePointsTasks)}
                fill="url(#purple-glow)"
              />
            )}

            {/* Lines */}
            <path
              d={generatePath(linePointsHealth)}
              fill="none"
              stroke="var(--accent-cyan)"
              filter="url(#glow-cyan)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d={generatePath(linePointsTasks)}
              fill="none"
              stroke="var(--accent-purple)"
              filter="url(#glow-purple)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Dots */}
            {linePointsHealth.map((p, i) => (
              <circle
                key={`health-dot-${i}`}
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="var(--bg-dark)"
                stroke="var(--accent-cyan)"
                strokeWidth="2"
              />
            ))}
            {linePointsTasks.map((p, i) => (
              <circle
                key={`task-dot-${i}`}
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="var(--bg-dark)"
                stroke="var(--accent-purple)"
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>
      </div>

      {/* Chart 2: Monthly Cash Flow */}
      <div className="glass-panel">
        <div className="chart-header">
          <h3>Cash Flow Dynamics</h3>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--accent-emerald)' }} />
              Income
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--accent-rose)' }} />
              Expenses
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: 'var(--accent-amber)' }} />
              Investments
            </div>
          </div>
        </div>

        <div className="svg-chart-container" style={{ position: 'relative' }}>
          {finances.length === 0 ? (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', zIndex: 5, background: 'rgba(7, 10, 19, 0.6)', borderRadius: '12px' }}>
              📈 Log transactions in Finance to see cash flow
            </div>
          ) : null}
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
            {/* Gridlines */}
            {[0, 0.5, 1].map((ratio) => {
              const val = ratio * maxFinanceValue;
              const y = paddingTop + chartHeight - ratio * chartHeight;
              return (
                <g key={ratio}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={width - paddingRight}
                    y2={y}
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingLeft - 10}
                    y={y + 4}
                    fill="var(--text-secondary)"
                    fontSize="10"
                    textAnchor="end"
                  >
                    {symbol}{Math.round(val)}
                  </text>
                </g>
              );
            })}

            {/* Render Bars */}
            {cashFlowData.map((d, i) => {
              const groupWidth = chartWidth / cashFlowData.length;
              const xGroup = paddingLeft + i * groupWidth;
              
              // Spacing setup for 3 bars
              const barWidth = 14;
              const gap = 3;
              const startX = xGroup + (groupWidth / 2) - 24; // (3 * 14 + 2 * 3) = 48 -> center start is (groupWidth/2) - 24

              // Income Bar (Emerald)
              const incomeHeight = (d.income / maxFinanceValue) * chartHeight;
              const incomeX = startX;
              const incomeY = paddingTop + chartHeight - incomeHeight;

              // Expense Bar (Rose)
              const expenseHeight = (d.expense / maxFinanceValue) * chartHeight;
              const expenseX = startX + barWidth + gap;
              const expenseY = paddingTop + chartHeight - expenseHeight;

              // Investment Bar (Cyan)
              const investmentHeight = (d.investment / maxFinanceValue) * chartHeight;
              const investmentX = startX + 2 * (barWidth + gap);
              const investmentY = paddingTop + chartHeight - investmentHeight;

              return (
                <g key={i}>
                  {/* Income bar */}
                  <rect
                    x={incomeX}
                    y={incomeY}
                    width={barWidth}
                    height={Math.max(2, incomeHeight)}
                    rx="3"
                    fill="url(#emerald-bar)"
                    opacity="0.85"
                  />
                  {/* Expense bar */}
                  <rect
                    x={expenseX}
                    y={expenseY}
                    width={barWidth}
                    height={Math.max(2, expenseHeight)}
                    rx="3"
                    fill="url(#rose-bar)"
                    opacity="0.85"
                  />
                  {/* Investment bar */}
                  <rect
                    x={investmentX}
                    y={investmentY}
                    width={barWidth}
                    height={Math.max(2, investmentHeight)}
                    rx="3"
                    fill="url(#amber-bar)"
                    opacity="0.85"
                  />
                  {/* X axis labels */}
                  <text
                    x={xGroup + groupWidth / 2}
                    y={height - 10}
                    fill="var(--text-secondary)"
                    fontSize="11"
                    textAnchor="middle"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
