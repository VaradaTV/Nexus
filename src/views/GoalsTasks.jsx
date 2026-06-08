import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlusIcon, TasksIcon, GoalsIcon, TrashIcon, CheckIcon, CalendarIcon } from '../components/Icons';

export default function GoalsTasks() {
  const {
    goals,
    tasks,
    addGoal,
    deleteGoal,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    getGoalProgress,
    theme
  } = useApp();

  // Modal forms states
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // New Goal State
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDesc, setNewGoalDesc] = useState('');
  const [newGoalCat, setNewGoalCat] = useState('Career & Projects');
  const [newGoalDate, setNewGoalDate] = useState('');

  // New Task State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskGoal, setNewTaskGoal] = useState('');
  const [newTaskSubtasks, setNewTaskSubtasks] = useState(''); // comma-separated

  const handleAddGoalSubmit = (e) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    addGoal({
      title: newGoalTitle,
      description: newGoalDesc,
      category: newGoalCat,
      targetDate: newGoalDate || new Date().toISOString().split('T')[0]
    });

    setNewGoalTitle('');
    setNewGoalDesc('');
    setNewGoalDate('');
    setShowGoalModal(false);
  };

  const handleAddTaskSubmit = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    // Parse comma-separated subtasks
    const subtaskArray = newTaskSubtasks
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map((s, idx) => ({ id: `sub-${Date.now()}-${idx}`, title: s, completed: false }));

    addTask({
      title: newTaskTitle,
      description: newTaskDesc,
      priority: newTaskPriority,
      dueDate: newTaskDate || new Date().toISOString().split('T')[0],
      goalId: newTaskGoal || null,
      status: 'todo',
      subtasks: subtaskArray
    });

    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskPriority('Medium');
    setNewTaskDate('');
    setNewTaskGoal('');
    setNewTaskSubtasks('');
    setShowTaskModal(false);
  };

  const toggleSubtask = (taskId, subtaskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    updateTask(taskId, { subtasks: updatedSubtasks });
  };

  // Filter Tasks by completion status
  const todoTasks = tasks.filter(t => !t.completed);
  const completedTasksList = tasks.filter(t => t.completed);

  return (
    <div className="goals-tasks-redesign" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Sleek Cyberpunk Header Section */}
      <div className="gt-header-section" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '1.25rem'
      }}>
        <div>
          <h1 className="gt-title" style={{
            fontSize: '2rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, var(--text-primary) 30%, var(--accent-purple) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
            margin: 0
          }}>
            Goals & Tasks
          </h1>
          <p className="gt-subtitle" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Set high-level macro-goals and check off your daily micro-tasks.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary gt-action-btn" onClick={() => setShowGoalModal(true)} style={{
            border: '1px solid rgba(157, 78, 221, 0.4)',
            background: 'rgba(157, 78, 221, 0.05)',
            color: 'var(--accent-purple)',
            fontWeight: 600,
            transition: 'all 0.3s ease'
          }}>
            <PlusIcon size={16} /> [+ New Goal]
          </button>
        </div>
      </div>

      {/* TOP SECTION: Macro-Goals Carousel/Grid */}
      <div className="gt-goals-section" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{
            fontSize: '1.1rem',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            <GoalsIcon size={18} style={{ color: 'var(--accent-purple)' }} /> Macro-Goals
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {goals.length} Active Goals
          </span>
        </div>

        {goals.length === 0 ? (
          <div className="glass-panel gt-empty-state" style={{
            padding: '2.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'rgba(13, 18, 36, 0.3)'
          }}>
            <GoalsIcon size={32} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              No active goals. Set a macro-achievement to keep you focused.
            </p>
            <button className="btn btn-secondary" onClick={() => setShowGoalModal(true)} style={{ fontSize: '0.8rem', padding: '0.45rem 1rem' }}>
              Create a Goal
            </button>
          </div>
        ) : (
          <div className="gt-goals-carousel" style={{
            display: 'flex',
            gap: '1.25rem',
            overflowX: 'auto',
            paddingBottom: '0.85rem',
            scrollbarWidth: 'thin',
            WebkitOverflowScrolling: 'touch'
          }}>
            {goals.map((g) => {
              const progress = getGoalProgress(g.id);
              return (
                <div key={g.id} className="gt-goal-banner-wrapper" style={{
                  flex: '0 0 320px',
                  minWidth: '320px',
                  display: 'flex'
                }}>
                  <div className="gt-goal-banner" style={{
                    flex: 1,
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    position: 'relative',
                    overflow: 'hidden',
                    background: theme === 'light'
                      ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(238, 242, 255, 0.9) 100%)'
                      : 'linear-gradient(135deg, rgba(13, 18, 36, 0.7) 0%, rgba(22, 28, 54, 0.5) 100%)',
                    border: theme === 'light'
                      ? '1px solid rgba(15, 23, 42, 0.08)'
                      : '1px solid var(--border-color)',
                    borderRadius: '16px',
                    boxShadow: theme === 'light' ? '0 8px 24px rgba(31, 38, 135, 0.04)' : '0 8px 24px rgba(0,0,0,0.15)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)'
                  }}>
                    {/* Neon Glow Overlay Effect */}
                    <div style={{
                      position: 'absolute',
                      top: '-40px',
                      right: '-40px',
                      width: '100px',
                      height: '100px',
                      background: 'radial-gradient(circle, var(--accent-purple-glow) 0%, transparent 70%)',
                      zIndex: 0,
                      pointerEvents: 'none'
                    }} />

                    <div className="gt-goal-card-header" style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      zIndex: 1
                    }}>
                      <div>
                        <span className="gt-goal-cat-tag" style={{
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: g.category?.toLowerCase().includes('health') ? 'var(--accent-cyan)' :
                                 g.category?.toLowerCase().includes('finance') ? 'var(--accent-emerald)' : 'var(--accent-purple)',
                          background: g.category?.toLowerCase().includes('health') ? 'var(--accent-cyan-glow)' :
                                      g.category?.toLowerCase().includes('finance') ? 'var(--accent-emerald-glow)' : 'var(--accent-purple-glow)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '6px',
                          letterSpacing: '0.05em'
                        }}>
                          {g.category || 'General'}
                        </span>
                        <h3 style={{
                          fontSize: '1.15rem',
                          fontWeight: 700,
                          marginTop: '0.45rem',
                          color: 'var(--text-primary)',
                          lineHeight: 1.25,
                          marginRight: '1.5rem'
                        }}>
                          {g.title}
                        </h3>
                      </div>
                      <button 
                        onClick={() => deleteGoal(g.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '0.2rem',
                          transition: 'color 0.2s',
                          marginTop: '-0.2rem'
                        }}
                        className="hover-brighten"
                        title="Delete Goal"
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                    
                    {g.description && (
                      <p style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        margin: 0,
                        zIndex: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.4
                      }}>
                        {g.description}
                      </p>
                    )}
                    
                    <div style={{ marginTop: 'auto', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 500 }}>Goal Progress</span>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{progress}%</span>
                      </div>
                      <div className="progress-bar-container" style={{
                        background: theme === 'light' ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '6px',
                        height: '8px'
                      }}>
                        <div className="progress-bar-fill" style={{
                          width: `${progress}%`,
                          background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))',
                          borderRadius: '6px',
                          boxShadow: '0 0 8px rgba(157, 78, 221, 0.4)'
                        }} />
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.725rem',
                      color: 'var(--text-muted)',
                      zIndex: 1,
                      marginTop: '0.25rem',
                      borderTop: theme === 'light' ? '1px solid rgba(15, 23, 42, 0.06)' : '1px solid rgba(255, 255, 255, 0.04)',
                      paddingTop: '0.5rem'
                    }}>
                      <CalendarIcon size={12} /> Target: {g.targetDate}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BOTTOM SECTION: Asymmetric split for Micro-Execution */}
      <div className="gt-bottom-layout" style={{
        display: 'grid',
        gridTemplateColumns: '65fr 35fr',
        gap: '2rem'
      }}>
        
        {/* LEFT SIDE (65% width): Daily To-Do Checklist */}
        <div className="gt-todo-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{
              fontSize: '1.1rem',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              <TasksIcon size={18} style={{ color: 'var(--accent-cyan)' }} /> Daily Execution List
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button 
                onClick={() => setShowTaskModal(true)}
                style={{
                  background: 'rgba(0, 180, 216, 0.05)',
                  border: '1px solid rgba(0, 180, 216, 0.25)',
                  color: 'var(--accent-cyan)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '0.3rem 0.6rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  transition: 'all 0.2s'
                }}
                className="hover-brighten"
              >
                <PlusIcon size={12} /> Add Task
              </button>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {todoTasks.length} Pending
              </span>
            </div>
          </div>

          <div className="glass-panel" style={{
            padding: '1.5rem',
            background: 'rgba(13, 18, 36, 0.4)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            minHeight: '260px',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {todoTasks.length === 0 ? (
              <div style={{
                textAlign: 'center',
                margin: 'auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                opacity: 0.8
              }}>
                <CheckIcon size={28} style={{ color: 'var(--accent-emerald)' }} />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  All tasks checked off! Enjoy the peace.
                </p>
                <button className="btn btn-secondary" onClick={() => setShowTaskModal(true)} style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem', marginTop: '0.5rem' }}>
                  Add a Task
                </button>
              </div>
            ) : (
              <div className="gt-todo-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {todoTasks.map((t) => (
                  <div key={t.id} className={`gt-todo-item-row prio-${t.priority.toLowerCase()}`}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                      {/* Modern Custom Checkbox button with check off micro-interaction */}
                      <button
                        onClick={() => toggleTask(t.id)}
                        className="gt-checkbox-button"
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '6px',
                          border: '1.5px solid var(--text-muted)',
                          background: 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          marginTop: '0.15rem',
                          flexShrink: 0,
                          transition: 'all 0.2s'
                        }}
                        title="Check off task"
                      >
                        <span className="checkmark" style={{ opacity: 0, fontSize: '0.7rem' }}>✓</span>
                      </button>

                      {/* Task text info */}
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <h4 style={{
                            fontSize: '0.925rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            margin: 0
                          }}>
                            {t.title}
                          </h4>
                          <span className={`priority-badge priority-${t.priority.toLowerCase()}`} style={{
                            fontSize: '0.65rem',
                            padding: '0.1rem 0.4rem',
                            borderRadius: '4px',
                            fontWeight: 700,
                            textTransform: 'uppercase'
                          }}>
                            {t.priority}
                          </span>
                          {t.goalId && (
                            <span className="gt-task-goal-tag" style={{
                              fontSize: '0.65rem',
                              background: 'rgba(157, 78, 221, 0.08)',
                              color: '#c77dff',
                              border: '1px solid rgba(157, 78, 221, 0.15)',
                              padding: '0.1rem 0.4rem',
                              borderRadius: '4px',
                              maxWidth: '120px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              🎯 {goals.find(g => g.id === t.goalId)?.title || 'Goal'}
                            </span>
                          )}
                        </div>
                        {t.description && (
                          <p style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                            margin: '0.25rem 0 0 0',
                            lineHeight: 1.45
                          }}>
                            {t.description}
                          </p>
                        )}

                        {/* Inline subtasks list checklist */}
                        {t.subtasks && t.subtasks.length > 0 && (
                          <div className="gt-subtasks-box" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.35rem',
                            margin: '0.65rem 0 0.25rem 0',
                            paddingLeft: '0.25rem',
                            borderLeft: '1.5px solid rgba(255,255,255,0.05)'
                          }}>
                            {t.subtasks.map(s => (
                              <label key={s.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '0.75rem',
                                color: s.completed ? 'var(--text-muted)' : 'var(--text-secondary)',
                                cursor: 'pointer'
                              }}>
                                <input 
                                  type="checkbox" 
                                  checked={s.completed} 
                                  onChange={() => toggleSubtask(t.id, s.id)}
                                  style={{
                                    accentColor: 'var(--accent-purple)',
                                    width: '13px',
                                    height: '13px',
                                    cursor: 'pointer'
                                  }}
                                />
                                <span style={{ textDecoration: s.completed ? 'line-through' : 'none' }}>
                                  {s.title}
                                </span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.7rem',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap'
                        }}>
                          <CalendarIcon size={12} /> {t.dueDate}
                        </span>
                        <button 
                          onClick={() => deleteTask(t.id)} 
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '0.2rem'
                          }}
                          className="hover-brighten"
                          title="Delete Task"
                        >
                          <TrashIcon size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE (35% width): Recently Completed Log */}
        <div className="gt-completed-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{
              fontSize: '1.1rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Completed Log
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {completedTasksList.length} Finished
            </span>
          </div>

          <div className="glass-panel gt-completed-panel" style={{
            padding: '1.25rem',
            background: 'rgba(13, 18, 36, 0.25)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            maxHeight: '380px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            {completedTasksList.length === 0 ? (
              <div style={{
                textAlign: 'center',
                margin: 'auto',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                padding: '2rem 0'
              }}>
                No completed tasks logs. Let's get to work!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {completedTasksList.map((t) => (
                  <div key={t.id} className="gt-completed-row" style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    background: 'rgba(0,0,0,0.15)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: '8px',
                    opacity: 0.65,
                    transition: 'all 0.2s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', overflow: 'hidden', flex: 1 }}>
                      <span style={{ color: 'var(--accent-emerald)', fontSize: '0.9rem', flexShrink: 0 }}>✓</span>
                      <span style={{
                        textDecoration: 'line-through',
                        fontSize: '0.825rem',
                        color: 'var(--text-secondary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }} title={t.title}>
                        {t.title}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexShrink: 0 }}>
                      <button 
                        onClick={() => toggleTask(t.id)} 
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--accent-purple)',
                          cursor: 'pointer',
                          fontSize: '0.725rem',
                          fontWeight: 600,
                          padding: '0.15rem 0.35rem',
                          borderRadius: '4px',
                          transition: 'background 0.2s'
                        }}
                        className="btn-reopen"
                      >
                        Reopen
                      </button>
                      <button 
                        onClick={() => deleteTask(t.id)} 
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--accent-rose)',
                          cursor: 'pointer',
                          padding: '0.15rem'
                        }}
                        title="Delete Permanently"
                      >
                        <TrashIcon size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 1. Modal: New Goal */}
      {showGoalModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Create High-Level Goal</h3>
              <button className="modal-close-btn" onClick={() => setShowGoalModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddGoalSubmit}>
              <div className="form-group">
                <label>Goal Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Run a Marathon"
                  className="form-control"
                  value={newGoalTitle}
                  onChange={e => setNewGoalTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="What does success look like?"
                  className="form-control"
                  rows="3"
                  value={newGoalDesc}
                  onChange={e => setNewGoalDesc(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  className="form-control"
                  value={newGoalCat}
                  onChange={e => setNewGoalCat(e.target.value)}
                >
                  <option>Career & Projects</option>
                  <option>Health & Fitness</option>
                  <option>Finance</option>
                  <option>Personal Growth</option>
                  <option>Relationships</option>
                </select>
              </div>
              <div className="form-group">
                <label>Target Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={newGoalDate}
                  onChange={e => setNewGoalDate(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowGoalModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent-purple)' }}>Create Goal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: New Task */}
      {showTaskModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Add New Task</h3>
              <button className="modal-close-btn" onClick={() => setShowTaskModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddTaskSubmit}>
              <div className="form-group">
                <label>Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Buy running gear"
                  className="form-control"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Task details..."
                  className="form-control"
                  rows="2"
                  value={newTaskDesc}
                  onChange={e => setNewTaskDesc(e.target.value)}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    className="form-control"
                    value={newTaskPriority}
                    onChange={e => setNewTaskPriority(e.target.value)}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={newTaskDate}
                    onChange={e => setNewTaskDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Link to Goal (Optional)</label>
                <select
                  className="form-control"
                  value={newTaskGoal}
                  onChange={e => setNewTaskGoal(e.target.value)}
                >
                  <option value="">-- General Task (No Goal) --</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id}>{g.title}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Subtasks (Optional - Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Buy socks, Buy shoes, Try laces"
                  className="form-control"
                  value={newTaskSubtasks}
                  onChange={e => setNewTaskSubtasks(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent-purple)' }}>Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
