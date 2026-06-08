import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TrashIcon, ActivityIcon, SmileIcon } from '../components/Icons';

// Inline Icons
const EditIcon = ({ size = 14, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const CheckIcon = ({ size = 14, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CloseIcon = ({ size = 14, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" x2="6" y1="6" y2="18" />
    <line x1="6" x2="18" y1="6" y2="18" />
  </svg>
);

const CalendarIcon = ({ size = 14, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const getPastDateString = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const getDayOfWeekName = (dateStr) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const d = new Date(dateStr);
  return days[d.getDay()];
};

export default function HealthHabits() {
  const {
    habits,
    biometrics,
    addHabit,
    renameHabit,
    deleteHabit,
    toggleHabit,
    logBiometric,
    getHealthScoreForDate,
    weightUnit,
    setWeightUnit
  } = useApp();

  const todayStr = getPastDateString(0);
  const todayBiometrics = biometrics.find(b => b.date === todayStr) || {
    weight: 180,
    goalWeight: 175,
    mood: 3
  };

  // Local Form / Interactive States
  const [newHabitName, setNewHabitName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const unit = weightUnit;
  
  // Weight fields in chosen unit
  const [weight, setWeight] = useState(() => {
    const w = todayBiometrics.weight;
    return weightUnit === 'kg' ? (w / 2.20462).toFixed(1) : w;
  });
  const [goalWeight, setGoalWeight] = useState(() => {
    const gw = todayBiometrics.goalWeight;
    return weightUnit === 'kg' ? (gw / 2.20462).toFixed(1) : gw;
  });
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(false);

  // Calculations for Streaks & Completion rates
  const calculateStreak = () => {
    let streak = 0;
    const todayStr = getPastDateString(0);
    const yesterdayStr = getPastDateString(1);
    
    const hasToday = habits.some(h => !!h.history[todayStr]);
    const hasYesterday = habits.some(h => !!h.history[yesterdayStr]);
    
    if (!hasToday && !hasYesterday) return 0;
    
    let daysAgo = hasToday ? 0 : 1;
    const maxDays = 180;
    while (daysAgo < maxDays) {
      const dStr = getPastDateString(daysAgo);
      const done = habits.some(h => !!h.history[dStr]);
      if (done) {
        streak++;
        daysAgo++;
      } else {
        break;
      }
    }
    return streak;
  };


  const calculateWeeklyCompletion = () => {
    if (habits.length === 0) return 0;
    let checkedCount = 0;
    for (let i = 0; i < 7; i++) {
      const dStr = getPastDateString(i);
      checkedCount += habits.filter(h => !!h.history[dStr]).length;
    }
    const totalPossible = 7 * habits.length;
    return Math.round((checkedCount / totalPossible) * 100);
  };

  // Handlers
  const handleAddHabitSubmit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    addHabit(newHabitName);
    setNewHabitName('');
  };

  const handleStartRename = (habit) => {
    setEditingId(habit.id);
    setEditingName(habit.name);
  };

  const handleSaveRename = (id) => {
    if (!editingName.trim()) return;
    renameHabit(id, editingName);
    setEditingId(null);
  };

  // Convert inputs to store as pounds (lbs) in context
  const handleWeightSubmit = (e) => {
    e.preventDefault();
    const storedWeight = unit === 'kg' ? parseFloat(weight) * 2.20462 : parseFloat(weight);
    const storedGoal = unit === 'kg' ? parseFloat(goalWeight) * 2.20462 : parseFloat(goalWeight);

    logBiometric({
      weight: storedWeight,
      goalWeight: storedGoal,
      mood: todayBiometrics.mood
    });
  };

  const handleMoodSelect = (selectedMood) => {
    const storedWeight = unit === 'kg' ? parseFloat(weight) * 2.20462 : parseFloat(weight);
    const storedGoal = unit === 'kg' ? parseFloat(goalWeight) * 2.20462 : parseFloat(goalWeight);

    logBiometric({
      weight: storedWeight,
      goalWeight: storedGoal,
      mood: selectedMood
    });
  };

  const handleToggleUnit = (newUnit) => {
    if (newUnit === unit) return;
    setWeightUnit(newUnit);
    if (newUnit === 'kg') {
      setWeight(prev => prev ? (parseFloat(prev) / 2.20462).toFixed(1) : '');
      setGoalWeight(prev => prev ? (parseFloat(prev) / 2.20462).toFixed(1) : '');
    } else {
      setWeight(prev => prev ? (parseFloat(prev) * 2.20462).toFixed(1) : '');
      setGoalWeight(prev => prev ? (parseFloat(prev) * 2.20462).toFixed(1) : '');
    }
  };

  const todayScore = getHealthScoreForDate(todayStr);
  const currentStreak = calculateStreak();
  const weeklyCompletion = calculateWeeklyCompletion();
  const todayCompletedCount = habits.filter(h => !!h.history[todayStr]).length;

  // Last 7 days logs for mini mood strip
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    last7Days.push(getPastDateString(i));
  }

  // Calendar days: 30 days default or 90 days expanded
  const calendarDaysCount = isCalendarExpanded ? 90 : 30;
  const calendarDays = [];
  for (let i = calendarDaysCount - 1; i >= 0; i--) {
    calendarDays.push(getPastDateString(i));
  }

  // Weight logs adapted dynamically to Lbs/Kg unit toggle
  const weightLogs = biometrics
    .filter(b => b.weight !== undefined)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Determine chart dimensions
  const svgWidth = 320;
  const svgHeight = 140;
  const svgPadding = 20;

  let weightPoints = [];
  
  // Calculate weights in chosen display unit
  const currentGoalWeight = unit === 'kg' 
    ? (todayBiometrics.goalWeight || 175) / 2.20462 
    : (todayBiometrics.goalWeight || 175);

  let minW = currentGoalWeight - 15;
  let maxW = currentGoalWeight + 15;

  const displayLogs = weightLogs.map(l => ({
    date: l.date,
    weight: unit === 'kg' ? l.weight / 2.20462 : l.weight,
    goalWeight: unit === 'kg' ? l.goalWeight / 2.20462 : l.goalWeight
  }));

  if (displayLogs.length > 0) {
    const loggedWeights = displayLogs.map(l => l.weight);
    const minLogged = Math.min(...loggedWeights);
    const maxLogged = Math.max(...loggedWeights);
    minW = Math.min(minW, minLogged - 5);
    maxW = Math.max(maxW, maxLogged + 5);
  }

  if (minW === maxW) {
    minW -= 10;
    maxW += 10;
  }

  if (displayLogs.length > 0) {
    weightPoints = displayLogs.map((l, index) => {
      const x = svgPadding + (index / Math.max(1, displayLogs.length - 1)) * (svgWidth - 2 * svgPadding);
      const y = svgHeight - svgPadding - ((l.weight - minW) / (maxW - minW)) * (svgHeight - 2 * svgPadding);
      return { x, y, weight: l.weight, date: l.date };
    });
  }

  const goalLineY = svgHeight - svgPadding - ((currentGoalWeight - minW) / (maxW - minW)) * (svgHeight - 2 * svgPadding);

  // Quick stats: Mood Trend Text
  const getMoodTrendText = () => {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const dStr = getPastDateString(i);
      const bio = biometrics.find(b => b.date === dStr);
      if (bio && bio.mood !== undefined) {
        let val = 3;
        if (bio.mood === '😞') val = 1;
        else if (bio.mood === '🙁') val = 2;
        else if (bio.mood === '😐') val = 3;
        else if (bio.mood === '🙂') val = 4;
        else if (bio.mood === '😄') val = 5;
        else if (!isNaN(bio.mood)) {
          const parsed = parseFloat(bio.mood);
          val = parsed > 5 ? parsed / 2 : parsed;
        }
        sum += val;
        count++;
      }
    }
    if (count === 0) return 'No logs yet';
    const avg = sum / count;
    let label;
    if (avg < 1.5) label = 'Awful 😞';
    else if (avg < 2.5) label = 'Bad 🙁';
    else if (avg < 3.5) label = 'Okay 😐';
    else if (avg < 4.5) label = 'Good 🙂';
    else label = 'Great 😄';
    return `${label} (${avg.toFixed(1)}/5)`;
  };

  // Quick stats: Weight change Text
  const getWeightChangeText = () => {
    if (weightLogs.length < 2) return 'Need 2+ logs';
    const latest = weightLogs[weightLogs.length - 1].weight;
    const first = weightLogs[0].weight;
    const diff = latest - first;
    const displayDiff = unit === 'kg' ? diff / 2.20462 : diff;
    return `${displayDiff > 0 ? '+' : ''}${displayDiff.toFixed(1)} ${unit}`;
  };

  return (
    <div className="health-habits-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Page Title */}
      <div className="page-title-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Health & Wellness</h1>
          <p className="page-subtitle">Form healthy routines, log daily weight goals, and track your mood index.</p>
        </div>
      </div>

      <div className="health-habits-grid" style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '1.5rem'
      }}>

        {/* LEFT COLUMN: Check-In & Calendars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Daily Habits checklist */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ActivityIcon size={18} style={{ color: 'var(--accent-cyan)' }} /> Daily Wellness Check-In
              </h2>
              <span style={{ fontSize: '0.8rem', background: 'var(--accent-cyan-glow)', color: 'var(--accent-cyan)', padding: '0.2rem 0.5rem', borderRadius: '6px' }}>
                {todayCompletedCount}/{habits.length} Done Today
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {habits.map((habit) => {
                const isChecked = !!habit.history[todayStr];
                const isEditing = editingId === habit.id;

                return (
                  <div
                    key={habit.id}
                    className="habit-check-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: isChecked ? 'rgba(0, 180, 216, 0.05)' : 'rgba(255, 255, 255, 0.01)',
                      border: '1px solid',
                      borderColor: isChecked ? 'rgba(0, 180, 216, 0.25)' : 'var(--border-color)',
                      borderRadius: '10px',
                      padding: '0.65rem 1rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    
                    {/* Left: Check status + name input */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                      <button
                        onClick={() => toggleHabit(habit.id, todayStr)}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          border: '1.5px solid',
                          borderColor: isChecked ? 'var(--accent-cyan)' : 'var(--text-muted)',
                          background: isChecked ? 'var(--accent-cyan)' : 'transparent',
                          color: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.8rem',
                          padding: 0
                        }}
                      >
                        {isChecked && '✓'}
                      </button>

                      {isEditing ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          style={{
                            background: 'rgba(0, 0, 0, 0.35)',
                            border: '1px solid var(--accent-cyan)',
                            color: 'var(--text-primary)',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.9rem',
                            width: '180px',
                            outline: 'none'
                          }}
                          autoFocus
                        />
                      ) : (
                        <span style={{
                          fontSize: '0.925rem',
                          color: isChecked ? 'var(--text-primary)' : 'var(--text-secondary)',
                          textDecoration: isChecked ? 'line-through' : 'none',
                          opacity: isChecked ? 0.75 : 1
                        }}>
                          {habit.name}
                        </span>
                      )}
                    </div>

                    {/* Right: Inline Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSaveRename(habit.id)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--accent-emerald)', cursor: 'pointer', padding: '0.2rem' }}
                            title="Save name"
                          >
                            <CheckIcon size={16} />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '0.2rem' }}
                            title="Cancel rename"
                          >
                            <CloseIcon size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleStartRename(habit)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                            className="hover-brighten"
                            title="Rename Parameter"
                          >
                            <EditIcon size={14} />
                          </button>
                          <button
                            onClick={() => deleteHabit(habit.id)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                            className="hover-brighten"
                            title="Delete Parameter"
                          >
                            <TrashIcon size={14} />
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                );
              })}

              {/* Add custom habit input */}
              <form onSubmit={handleAddHabitSubmit} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Create custom habit (e.g. Vitamins, Stretching)..."
                  className="form-control"
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  style={{ flex: 1, fontSize: '0.85rem', padding: '0.45rem 0.75rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
                  + Add
                </button>
              </form>
            </div>
          </div>

          {/* Compact 1-5 Mood Tracker Scale */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <SmileIcon size={18} style={{ color: 'var(--accent-rose)' }} /> Mood Tracker
            </h2>

            {/* 1-5 Compact Scale Grid */}
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              {[
                { val: 1, emoji: '😞', label: 'Awful', color: 'var(--accent-rose)', glow: 'rgba(255, 71, 102, 0.12)' },
                { val: 2, emoji: '🙁', label: 'Bad', color: 'var(--accent-amber)', glow: 'rgba(255, 170, 0, 0.12)' },
                { val: 3, emoji: '😐', label: 'Okay', color: 'var(--accent-purple)', glow: 'rgba(166, 92, 240, 0.12)' },
                { val: 4, emoji: '🙂', label: 'Good', color: 'var(--accent-cyan)', glow: 'rgba(0, 210, 243, 0.12)' },
                { val: 5, emoji: '😄', label: 'Great', color: 'var(--accent-emerald)', glow: 'rgba(5, 213, 146, 0.12)' }
              ].map((item) => {
                const isSelected = todayBiometrics.mood === item.val || todayBiometrics.mood === String(item.val) || (item.val === 1 && todayBiometrics.mood === '😞') || (item.val === 3 && todayBiometrics.mood === '😐') || (item.val === 4 && todayBiometrics.mood === '🙂') || (item.val === 5 && todayBiometrics.mood === '😄');
                return (
                  <button
                    key={item.val}
                    onClick={() => handleMoodSelect(item.val)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: isSelected ? item.glow : 'rgba(255, 255, 255, 0.02)',
                      border: '1.5px solid',
                      borderColor: isSelected ? item.color : 'var(--border-color)',
                      borderRadius: '10px',
                      padding: '0.5rem 0.25rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      flex: 1
                    }}
                  >
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: isSelected ? item.color : 'var(--text-secondary)' }}>{item.val}</span>
                    <span style={{ fontSize: '1.25rem', margin: '0.15rem 0' }}>{item.emoji}</span>
                    <span style={{ fontSize: '0.65rem', color: isSelected ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Recent Mood History Strip */}
            <div style={{ background: 'rgba(0, 0, 0, 0.15)', borderRadius: '10px', padding: '0.75rem 1rem', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Mood Index History (Last 7 Days)
              </span>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.25rem' }}>
                {last7Days.map((dStr) => {
                  const bio = biometrics.find(b => b.date === dStr);
                  const isToday = dStr === todayStr;
                  
                  // Map emoji to number if needed for display
                  let dispMood = '➖';
                  if (bio?.mood !== undefined) {
                    if (bio.mood === '😞' || bio.mood === 1 || bio.mood === '1') dispMood = '1 😞';
                    else if (bio.mood === '🙁' || bio.mood === 2 || bio.mood === '2') dispMood = '2 🙁';
                    else if (bio.mood === '😐' || bio.mood === 3 || bio.mood === '3') dispMood = '3 😐';
                    else if (bio.mood === '🙂' || bio.mood === 4 || bio.mood === '4') dispMood = '4 🙂';
                    else if (bio.mood === '😄' || bio.mood === 5 || bio.mood === '5') dispMood = '5 😄';
                    else dispMood = String(bio.mood);
                  }

                  return (
                    <div key={dStr} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', flex: 1 }}>
                      <span style={{ fontSize: '0.65rem', color: isToday ? 'var(--accent-purple)' : 'var(--text-muted)' }}>
                        {isToday ? 'Today' : getDayOfWeekName(dStr)}
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{dispMood}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* GitHub-style Habit Calendar */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarIcon size={18} style={{ color: 'var(--accent-purple)' }} /> Habits Contribution Calendar
              </h2>
              <button
                onClick={() => setIsCalendarExpanded(!isCalendarExpanded)}
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-purple)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
              >
                {isCalendarExpanded ? 'Show 30 Days' : 'Expand to 90 Days'}
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {calendarDays.map((dateStr) => {
                const total = habits.length;
                const completed = habits.filter(h => !!h.history[dateStr]).length;
                const ratio = total > 0 ? completed / total : 0;

                // Color mapping: shades of cyan glow
                let cellColor = '#13172c';
                let cellBorder = '1px solid rgba(255, 255, 255, 0.03)';
                let glow = 'none';

                if (total > 0 && completed > 0) {
                  if (ratio <= 0.25) {
                    cellColor = 'rgba(0, 180, 216, 0.2)';
                    cellBorder = '1px solid rgba(0, 180, 216, 0.4)';
                  } else if (ratio <= 0.5) {
                    cellColor = 'rgba(0, 180, 216, 0.4)';
                    cellBorder = '1px solid rgba(0, 180, 216, 0.6)';
                  } else if (ratio <= 0.75) {
                    cellColor = 'rgba(0, 180, 216, 0.7)';
                    cellBorder = '1px solid rgba(0, 180, 216, 0.8)';
                  } else {
                    cellColor = '#00b4d8';
                    cellBorder = '1px solid #90e0ef';
                    glow = '0 0 8px rgba(0, 180, 216, 0.8)';
                  }
                }

                return (
                  <div
                    key={dateStr}
                    className="habits-calendar-grid-cell"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      background: cellColor,
                      border: cellBorder,
                      boxShadow: glow,
                      cursor: 'pointer'
                    }}
                    title={`${dateStr}: ${completed}/${total} habits completed`}
                  />
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <span>Less</span>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <div style={{ width: '10px', height: '10px', background: '#13172c', borderRadius: '2px' }} />
                <div style={{ width: '10px', height: '10px', background: 'rgba(0, 180, 216, 0.2)', borderRadius: '2px' }} />
                <div style={{ width: '10px', height: '10px', background: 'rgba(0, 180, 216, 0.5)', borderRadius: '2px' }} />
                <div style={{ width: '10px', height: '10px', background: '#00b4d8', borderRadius: '2px' }} />
              </div>
              <span>More</span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Health Index, Weight Chart, Quick Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Health Score Summary Card */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'radial-gradient(circle at 100% 0%, rgba(157, 78, 221, 0.12) 0%, transparent 60%)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Today's Wellness Rating
                </span>
                <h3 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-purple)' }}>
                  {todayScore}/100
                </h3>
              </div>
              <div style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                border: '3px solid var(--accent-purple)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--accent-purple)',
                background: 'rgba(157, 78, 221, 0.05)'
              }}>
                {Math.round(todayScore)}%
              </div>
            </div>
          </div>

          {/* Weight Tracker Goal */}
          <div className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              top: '-35px',
              right: '-35px',
              width: '100px',
              height: '100px',
              background: 'radial-gradient(circle, var(--accent-cyan-glow) 0%, transparent 70%)',
              zIndex: 0,
              pointerEvents: 'none'
            }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <h2 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  📈 Weight Tracker Goal
                </h2>
                {/* Lbs/Kg switcher */}
                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '2px', border: '1px solid var(--border-color)' }}>
                  <button
                    type="button"
                    onClick={() => handleToggleUnit('lbs')}
                    style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: unit === 'lbs' ? 'var(--accent-purple)' : 'transparent',
                      color: unit === 'lbs' ? '#fff' : 'var(--text-secondary)'
                    }}
                  >
                    Lbs
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleUnit('kg')}
                    style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: unit === 'kg' ? 'var(--accent-purple)' : 'transparent',
                      color: unit === 'kg' ? '#fff' : 'var(--text-secondary)'
                    }}
                  >
                    Kg
                  </button>
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Plot logged daily weight against your target baseline.
              </p>

              <form onSubmit={handleWeightSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div className="form-group" style={{ margin: 0, flex: 1 }}>
                  <label style={{ fontSize: '0.725rem' }}>Log Weight ({unit})</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    className="form-control"
                    placeholder={`e.g. ${unit === 'kg' ? '80.0' : '176.4'}`}
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    style={{ padding: '0.35rem 0.6rem', fontSize: '0.85rem' }}
                  />
                </div>

                <div className="form-group" style={{ margin: 0, flex: 1 }}>
                  <label style={{ fontSize: '0.725rem' }}>Goal Target ({unit})</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    className="form-control"
                    placeholder={`e.g. ${unit === 'kg' ? '77.0' : '170'}`}
                    value={goalWeight}
                    onChange={(e) => setGoalWeight(e.target.value)}
                    style={{ padding: '0.35rem 0.6rem', fontSize: '0.85rem' }}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '0.45rem 1rem', fontSize: '0.825rem' }}>
                  Log
                </button>
              </form>

              {/* Custom SVG Line Chart */}
              <div style={{ display: 'flex', justifyContent: 'center', background: 'rgba(0, 0, 0, 0.15)', borderRadius: '10px', padding: '0.75rem', border: '1px solid var(--border-color)', position: 'relative' }}>
                {weightLogs.length === 0 ? (
                  <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(13, 18, 36, 0.85)',
                    color: 'var(--text-muted)',
                    fontSize: '0.775rem',
                    borderRadius: '10px'
                  }}>
                    No logged weight points yet
                  </div>
                ) : null}

                <svg width={svgWidth} height={svgHeight}>
                  <defs>
                    <linearGradient id="weight-glow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Baseline Grids */}
                  <line x1={svgPadding} y1={svgPadding} x2={svgWidth - svgPadding} y2={svgPadding} stroke="rgba(255, 255, 255, 0.05)" />
                  <line x1={svgPadding} y1={(svgHeight - 2 * svgPadding) / 2 + svgPadding} x2={svgWidth - svgPadding} y2={(svgHeight - 2 * svgPadding) / 2 + svgPadding} stroke="rgba(255, 255, 255, 0.05)" />
                  <line x1={svgPadding} y1={svgHeight - svgPadding} x2={svgWidth - svgPadding} y2={svgHeight - svgPadding} stroke="rgba(255, 255, 255, 0.05)" />

                  {/* Target goal line */}
                  <line
                    x1={svgPadding}
                    y1={goalLineY}
                    x2={svgWidth - svgPadding}
                    y2={goalLineY}
                    stroke="var(--accent-purple)"
                    strokeDasharray="4 3"
                    strokeWidth="1.5"
                  />
                  <text
                    x={svgWidth - svgPadding - 5}
                    y={goalLineY > 15 ? goalLineY - 4 : goalLineY + 12}
                    fill="var(--accent-purple)"
                    fontSize="8"
                    textAnchor="end"
                  >
                    Goal: {currentGoalWeight.toFixed(1)} {unit}
                  </text>

                  {/* Logged Weights Area Gradient Fill */}
                  {weightPoints.length > 1 && (
                    <path
                      d={`${weightPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')} L ${weightPoints[weightPoints.length - 1].x} ${svgHeight - svgPadding} L ${weightPoints[0].x} ${svgHeight - svgPadding} Z`}
                      fill="url(#weight-glow)"
                    />
                  )}

                  {/* Logged Weights Line */}
                  {weightPoints.length > 1 && (
                    <path
                      d={weightPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
                      fill="none"
                      stroke="var(--accent-cyan)"
                      strokeWidth="2"
                    />
                  )}

                  {/* Logged Weights Dots */}
                  {weightPoints.map((pt, i) => (
                    <g key={i}>
                      <circle cx={pt.x} cy={pt.y} r="3" fill="var(--accent-cyan)" />
                      <text x={pt.x} y={pt.y - 6} fill="var(--text-secondary)" fontSize="7" textAnchor="middle">
                        {pt.weight.toFixed(1)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          </div>

          {/* Quick Stats & Wellness Insights Summary Card */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              📊 Quick Stats & Insights
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
              
              {/* Habits Streak */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.85rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>🔥 Current Streak</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-amber)' }}>{currentStreak} Days</span>
              </div>

              {/* Weekly Success */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.85rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>📈 Weekly Success Rate</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-purple)' }}>{weeklyCompletion}%</span>
              </div>

              {/* Mood Trend */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.85rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>😊 Mood Trend</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-rose)' }}>{getMoodTrendText()}</span>
              </div>

              {/* Weight change trend */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.85rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>⚖ Weight Change</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>{getWeightChangeText()}</span>
              </div>

              {/* Completed today */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.85rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>✅ Habits Completed Today</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{todayCompletedCount} / {habits.length}</span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
