/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { EXCHANGE_RATES, getCurrencySymbol } from '../utils/financeHelpers';

const AppContext = createContext();

// Helper to get past dates relative to today
const getPastDateString = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const DEFAULT_GOALS = [];
const DEFAULT_TASKS = [];
const DEFAULT_NOTES = [];
const DEFAULT_FINANCES = [];

const DEFAULT_HABITS = [
  { id: 'habit-1', name: 'Hydration', history: {} },
  { id: 'habit-2', name: 'Sleep', history: {} },
  { id: 'habit-3', name: 'Exercise', history: {} },
  { id: 'habit-4', name: 'Healthy Eating', history: {} },
  { id: 'habit-5', name: 'Mindfulness', history: {} }
];

const DEFAULT_BIOMETRICS = [];

const DEFAULT_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'ai',
    text: 'Welcome to your Life OS. I am your integrated AI Life Assistant. Type here or use the quick buttons below to analyze your performance!',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];



export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('zyl_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    const saved = localStorage.getItem('zyl_users');
    if (saved) return JSON.parse(saved);
    const defaultUsers = [{ username: 'admin', email: 'admin@nexus.com', password: 'Password123' }];
    localStorage.setItem('zyl_users', JSON.stringify(defaultUsers));
    return defaultUsers;
  });

  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('zyl_goals');
    return saved ? JSON.parse(saved) : DEFAULT_GOALS;
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('zyl_tasks');
    return saved ? JSON.parse(saved) : DEFAULT_TASKS;
  });

  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('zyl_notes');
    return saved ? JSON.parse(saved) : DEFAULT_NOTES;
  });

  const [finances, setFinances] = useState(() => {
    const saved = localStorage.getItem('zyl_finances');
    return saved ? JSON.parse(saved) : DEFAULT_FINANCES;
  });

  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('zyl_habits');
    return saved ? JSON.parse(saved) : DEFAULT_HABITS;
  });

  const [biometrics, setBiometrics] = useState(() => {
    const saved = localStorage.getItem('zyl_biometrics');
    return saved ? JSON.parse(saved) : DEFAULT_BIOMETRICS;
  });

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('zyl_messages');
    return saved ? JSON.parse(saved) : DEFAULT_MESSAGES;
  });

  const [toasts, setToasts] = useState([]);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('zyl_theme') || 'dark';
  });

  const [displayCurrency, setDisplayCurrency] = useState(() => {
    return localStorage.getItem('zyl_display_currency') || 'USD';
  });

  const [weightUnit, setWeightUnit] = useState(() => {
    return localStorage.getItem('zyl_weight_unit') || 'lbs';
  });

  useEffect(() => {
    localStorage.setItem('zyl_display_currency', displayCurrency);
  }, [displayCurrency]);

  useEffect(() => {
    localStorage.setItem('zyl_weight_unit', weightUnit);
  }, [weightUnit]);

  useEffect(() => {
    localStorage.setItem('zyl_theme', theme);
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('zyl_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('zyl_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('zyl_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('zyl_finances', JSON.stringify(finances));
  }, [finances]);

  useEffect(() => {
    localStorage.setItem('zyl_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('zyl_biometrics', JSON.stringify(biometrics));
  }, [biometrics]);

  useEffect(() => {
    localStorage.setItem('zyl_messages', JSON.stringify(messages));
  }, [messages]);

  // Toast helper
  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const loginUser = (loginKey, password) => {
    const key = loginKey.trim().toLowerCase();
    const user = registeredUsers.find(
      (u) => u.username.toLowerCase() === key || u.email.toLowerCase() === key
    );
    if (!user) {
      return { success: false, message: 'No registered user found with that username or email.' };
    }
    if (user.password !== password) {
      return { success: false, message: 'Invalid password. Please try again.' };
    }

    const userSession = { username: user.username, email: user.email };
    setCurrentUser(userSession);
    localStorage.setItem('zyl_user', JSON.stringify(userSession));
    addToast(`Welcome back, ${user.username}!`, 'success');
    return { success: true };
  };

  const registerUser = (username, email, password) => {
    const nameLower = username.trim().toLowerCase();
    const emailLower = email.trim().toLowerCase();

    const exists = registeredUsers.some(
      (u) => u.username.toLowerCase() === nameLower || u.email.toLowerCase() === emailLower
    );
    if (exists) {
      return { success: false, message: 'Username or Email Address is already registered.' };
    }

    const newUser = { username: username.trim(), email: email.trim(), password };
    const updatedUsers = [...registeredUsers, newUser];
    setRegisteredUsers(updatedUsers);
    localStorage.setItem('zyl_users', JSON.stringify(updatedUsers));
    addToast(`Account for ${username} created! Please sign in.`, 'success');
    return { success: true };
  };

  const resetPasswordByEmail = (email, newPassword) => {
    const emailLower = email.trim().toLowerCase();
    const userIdx = registeredUsers.findIndex((u) => u.email.toLowerCase() === emailLower);

    if (userIdx === -1) {
      return { success: false, message: 'No registered account found with that email address.' };
    }

    const updatedUsers = [...registeredUsers];
    updatedUsers[userIdx] = { ...updatedUsers[userIdx], password: newPassword };
    setRegisteredUsers(updatedUsers);
    localStorage.setItem('zyl_users', JSON.stringify(updatedUsers));

    if (currentUser && currentUser.email.toLowerCase() === emailLower) {
      logoutUser();
      addToast('Password changed. Please sign in again.', 'warning');
    } else {
      addToast('Password successfully reset!', 'success');
    }
    return { success: true };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    localStorage.removeItem('zyl_user');
    addToast('Logged out successfully.', 'info');
  };

  // Operations
  const addGoal = (goal) => {
    const newGoal = { ...goal, id: `goal-${Date.now()}`, status: 'Active' };
    setGoals((prev) => [newGoal, ...prev]);
    addToast(`Goal "${newGoal.title}" created successfully!`, 'success');
  };

  const deleteGoal = (id) => {
    const goal = goals.find((g) => g.id === id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    // Unlink tasks
    setTasks((prev) => prev.map((t) => (t.goalId === id ? { ...t, goalId: null } : t)));
    addToast(`Goal "${goal?.title}" deleted. Linked tasks unlinked.`, 'warning');
  };

  const addTask = (task) => {
    const newTask = {
      ...task,
      id: `task-${Date.now()}`,
      completed: false,
      subtasks: task.subtasks || []
    };
    setTasks((prev) => [newTask, ...prev]);
    addToast(`Task "${newTask.title}" added.`, 'success');
  };

  const toggleTask = (id) => {
    let taskTitle = '';
    let nextState = false;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          taskTitle = t.title;
          nextState = !t.completed;
          return { ...t, completed: nextState };
        }
        return t;
      })
    );
    if (taskTitle) {
      addToast(nextState ? `Completed task: ${taskTitle}` : `Reopened task: ${taskTitle}`, 'info');
    }
  };

  const updateTask = (id, updatedFields) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updatedFields } : t)));
  };

  const deleteTask = (id) => {
    const task = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    addToast(`Task "${task?.title}" removed.`, 'warning');
  };

  const addNote = (note) => {
    const newNote = { 
      ...note, 
      id: `note-${Date.now()}`, 
      createdAt: getPastDateString(0),
      color: note.color || 'rgba(255,255,255,0.03)'
    };
    setNotes((prev) => [newNote, ...prev]);
    addToast(`Note "${newNote.title || 'Untitled'}" created.`, 'success');
    return newNote.id;
  };

  const updateNote = (id, updatedFields) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updatedFields } : n)));
  };

  const deleteNote = (id) => {
    const note = notes.find((n) => n.id === id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    addToast(`Note "${note?.title || 'Untitled'}" deleted.`, 'warning');
  };

  const addTransaction = (transaction) => {
    const newTx = { 
      ...transaction, 
      id: `fin-${Date.now()}`, 
      amount: parseFloat(transaction.amount),
      currency: transaction.currency || 'USD'
    };
    setFinances((prev) => [newTx, ...prev]);
    const symbol = getCurrencySymbol(newTx.currency);
    addToast(`${newTx.type} logged: ${symbol}${newTx.amount.toFixed(2)} for ${newTx.description || newTx.category}`, 'success');
  };

  const deleteTransaction = (id) => {
    const tx = finances.find((f) => f.id === id);
    setFinances((prev) => prev.filter((f) => f.id !== id));
    addToast(`Transaction of $${tx?.amount.toFixed(2)} removed.`, 'warning');
  };

  // Wellness dynamic Habits updates
  const addHabit = (name) => {
    if (!name.trim()) return;
    const newHabit = { id: `habit-${Date.now()}`, name: name.trim(), history: {} };
    setHabits((prev) => [...prev, newHabit]);
    addToast(`Habit parameter "${name}" added.`, 'success');
  };

  const renameHabit = (id, name) => {
    if (!name.trim()) return;
    setHabits((prev) => prev.map(h => h.id === id ? { ...h, name: name.trim() } : h));
    addToast(`Habit renamed to "${name}".`, 'info');
  };

  const deleteHabit = (id) => {
    const habit = habits.find(h => h.id === id);
    setHabits((prev) => prev.filter(h => h.id !== id));
    addToast(`Habit parameter "${habit?.name}" removed.`, 'warning');
  };

  const toggleHabit = (habitId, dateString) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === habitId) {
          const wasCompleted = !!h.history[dateString];
          return {
            ...h,
            history: {
              ...h.history,
              [dateString]: !wasCompleted
            }
          };
        }
        return h;
      })
    );
  };

  const logBiometric = (log) => {
    const todayStr = getPastDateString(0);
    setBiometrics((prev) => {
      const existingIdx = prev.findIndex((b) => b.date === todayStr);
      const newLog = {
        date: todayStr,
        weight: log.weight !== undefined ? parseFloat(log.weight) : (prev[existingIdx]?.weight || 180),
        goalWeight: log.goalWeight !== undefined ? parseFloat(log.goalWeight) : (prev[existingIdx]?.goalWeight || 180),
        mood: log.mood !== undefined ? log.mood : (prev[existingIdx]?.mood || '😐')
      };
      if (existingIdx !== -1) {
        const updated = [...prev];
        updated[existingIdx] = newLog;
        return updated;
      }
      return [...prev, newLog];
    });
    addToast('Wellness logs updated.', 'success');
  };

  const addMessage = (message) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        ...message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Derived Analytics helper methods
  const getGoalProgress = (goalId) => {
    const linkedTasks = tasks.filter((t) => t.goalId === goalId);
    if (linkedTasks.length === 0) return 0;
    const completedTasks = linkedTasks.filter((t) => t.completed);
    return Math.round((completedTasks.length / linkedTasks.length) * 100);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Revised Health Score Formula: Habits (60 pts max) + Mood emoji/scale (40 pts max)
  const getHealthScoreForDate = (dateStr) => {
    const activeHabits = habits;
    const totalHabits = activeHabits.length;
    let habitScore;
    if (totalHabits > 0) {
      const habitsCompleted = activeHabits.filter((h) => !!h.history[dateStr]).length;
      habitScore = (habitsCompleted / totalHabits) * 60;
    } else {
      habitScore = 60; // default if no parameters
    }

    const bio = biometrics.find((b) => b.date === dateStr);
    const moodVal = bio ? bio.mood : ''; 
    let moodScore = 25; // default neutral
    if (moodVal === '😞' || moodVal === 1 || moodVal === '1') moodScore = 10;
    else if (moodVal === '🙁' || moodVal === 2 || moodVal === '2') moodScore = 17.5;
    else if (moodVal === '😐' || moodVal === 3 || moodVal === '3') moodScore = 25;
    else if (moodVal === '🙂' || moodVal === 4 || moodVal === '4') moodScore = 32.5;
    else if (moodVal === '😄' || moodVal === 5 || moodVal === '5') moodScore = 40;

    return Math.round(habitScore + moodScore);
  };

  const getMonthlyNetStats = () => {
    const convertToUSD = (amount, cur = 'USD') => {
      return amount * (EXCHANGE_RATES[cur] || 1.0);
    };

    const incomeUSD = finances
      .filter((f) => f.type === 'Income')
      .reduce((sum, f) => sum + convertToUSD(f.amount, f.currency || 'USD'), 0);
    const expensesUSD = finances
      .filter((f) => f.type === 'Expense')
      .reduce((sum, f) => sum + convertToUSD(f.amount, f.currency || 'USD'), 0);
    const investmentsUSD = finances
      .filter((f) => f.type === 'Investment')
      .reduce((sum, f) => sum + convertToUSD(f.amount, f.currency || 'USD'), 0);

    const rate = EXCHANGE_RATES[displayCurrency] || 1.0;
    const income = incomeUSD / rate;
    const expenses = expensesUSD / rate;
    const investments = investmentsUSD / rate;

    const netSavings = income - expenses;
    const savingsRate = income > 0 ? Math.round((netSavings / income) * 100) : 0;
    const netWorth = income + investments - expenses;

    return {
      income,
      expenses,
      investments,
      netSavings,
      savingsRate,
      netWorth
    };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        loginUser,
        logoutUser,
        registeredUsers,
        registerUser,
        resetPasswordByEmail,
        getCurrencySymbol,
        goals,
        tasks,
        notes,
        finances,
        habits,
        biometrics,
        messages,
        toasts,
        addGoal,
        deleteGoal,
        addTask,
        toggleTask,
        updateTask,
        deleteTask,
        addNote,
        updateNote,
        deleteNote,
        addTransaction,
        deleteTransaction,
        addHabit,
        renameHabit,
        deleteHabit,
        toggleHabit,
        logBiometric,
        addMessage,
        getGoalProgress,
        getHealthScoreForDate,
        getMonthlyNetStats,
        addToast,
        theme,
        toggleTheme,
        displayCurrency,
        setDisplayCurrency,
        weightUnit,
        setWeightUnit
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
