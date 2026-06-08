import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SparklesIcon, SendIcon, ChevronRightIcon, FlameIcon } from './Icons';

export default function AISidebar() {
  const {
    messages,
    addMessage,
    goals,
    tasks,
    habits,
    biometrics,
    getGoalProgress,
    getHealthScoreForDate,
    getMonthlyNetStats
  } = useApp();

  const [input, setInput] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setInput('');

    // Add user message
    addMessage({ sender: 'user', text: userText });
    setIsTyping(true);

    // Simulate AI response based on text content
    setTimeout(() => {
      let reply;
      const text = userText.toLowerCase();

      if (text.includes('hello') || text.includes('hi') || text.includes('hey')) {
        reply = "Hello there! I am your Nexus AI Assistant. I can help analyze your weekly habits, compile your budget, or prioritize your goals. Click 'Analyze my week' below for a full diagnostic!";
      } else if (text.includes('goal') || text.includes('marathon') || text.includes('nexus')) {
        const activeGoalsStr = goals.map(g => `- **${g.title}** (${getGoalProgress(g.id)}% done)`).join('\n');
        reply = `You have ${goals.length} active goals:\n${activeGoalsStr || 'None currently'}\n\nTo progress, ensure you complete the linked tasks in the Kanban board.`;
      } else if (text.includes('finance') || text.includes('money') || text.includes('budget') || text.includes('expense')) {
        const stats = getMonthlyNetStats();
        reply = `Here is your current financial standing:\n- **Net Worth**: $${stats.netWorth.toFixed(2)}\n- **Monthly Savings Rate**: ${stats.savingsRate}%\n- **Total Income**: $${stats.income.toFixed(2)}\n- **Total Expenses**: $${stats.expenses.toFixed(2)}\n\nKeep logged items up-to-date in the Finance Ledger to maintain budgeting accuracy!`;
      } else if (text.includes('habit') || text.includes('health') || text.includes('mood')) {
        const todayScore = getHealthScoreForDate(new Date().toISOString().split('T')[0]);
        reply = `Today's calculated Health Score is **${todayScore}/100**.\n\nEnsure you check off your habits (Hydration, Exercise, Sleep, Meditation) and log today's mood/calories in the Health & Habits tab to maintain consistent streaks!`;
      } else {
        reply = "I understand. As an interconnected OS Assistant, I monitor your finances, health trends, and task outputs to keep you on track. Try typing 'finance stats' or ask about 'goals' for direct readouts, or use the quick buttons below!";
      }

      addMessage({ sender: 'ai', text: reply });
      setIsTyping(false);
    }, 1000);
  };

  const handleAnalyzeWeek = () => {
    setIsTyping(true);
    addMessage({ sender: 'user', text: 'Analyze my week' });

    setTimeout(() => {
      // Fetch dynamic variables for analysis
      const stats = getMonthlyNetStats();
      const activeGoals = goals.filter(g => g.status === 'Active');
      const completedTasks = tasks.filter(t => t.completed).length;
      const totalTasks = tasks.length;
      
      // Calculate average habit completion rate in last 7 days
      let totalChecks = 0;
      let possibleChecks = habits.length * 7;
      habits.forEach(h => {
        Object.values(h.history).forEach(val => {
          if (val) totalChecks++;
        });
      });
      const habitCompletionRate = possibleChecks > 0 ? Math.round((totalChecks / possibleChecks) * 100) : 0;

      // Calculate mood average
      const moodAvg = biometrics.length > 0
        ? (biometrics.reduce((sum, b) => sum + b.mood, 0) / biometrics.length).toFixed(1)
        : 'N/A';

      const analysis = `### 📊 Weekly Performance Analysis
Here is your life diagnostics report:

1. **Goals & Tasks**: You completed **${completedTasks}/${totalTasks}** total tasks. Your active goals (**${activeGoals.length}**) are tracking at an average progress rate of **${Math.round(goals.reduce((acc, g) => acc + getGoalProgress(g.id), 0) / (goals.length || 1))}%**.
2. **Financial Standing**:
   - Monthly Savings Rate: **${stats.savingsRate}%**
   - Income logged: **$${stats.income.toFixed(2)}**
   - Expenses logged: **$${stats.expenses.toFixed(2)}**
   - Current Balance: **$${(stats.income - stats.expenses).toFixed(2)}**
3. **Health & Habits**:
   - Habit Completion Rate: **${habitCompletionRate}%** in the past 7 days.
   - Average Mood rating: **${moodAvg}/10**.
   
*💡 Recommendations*: Your mood correlates positively with sleep. You missed Sleep logs on two days, leading to lower mood scores. Prioritize completing your **15km long training run** task to push your Marathon goal progress past 40%!`;

      addMessage({ sender: 'ai', text: analysis });
      setIsTyping(false);
    }, 1200);
  };

  const handleSuggestSchedule = () => {
    setIsTyping(true);
    addMessage({ sender: 'user', text: 'Suggest daily schedule' });

    setTimeout(() => {
      // Find high/medium priority pending tasks
      const pendingHighTasks = tasks.filter(t => !t.completed && (t.priority === 'High' || t.priority === 'Medium'));
      
      let scheduleText = `### 📅 Suggested Productive Schedule
Based on your active goals and high-priority tasks, here is a structured schedule:

- **07:00 AM** - Start hydration & complete 10 mins **Meditation** (Habit check-in).
- **08:30 AM** - *Deep Work Block*: Start task **"${pendingHighTasks[0]?.title || 'Set up database schemas'}"** (High priority).
- **12:00 PM** - Break, lunch, and log Calorie intake in Health.
- **02:00 PM** - *Administrative Tasks*: Resolve quick tasks like **"${pendingHighTasks[1]?.title || 'Buy groceries'}"**.
- **05:30 PM** - Workout session / Aerobic training (linked to fitness goals).
- **07:30 PM** - Log dinner, enter Reflections in Notepad, and record weight biometrics.

*💡 Pro Tip*: Tackling high-priority tasks before lunch increases daily task completion by up to 35%!`;

      addMessage({ sender: 'ai', text: scheduleText });
      setIsTyping(false);
    }, 1200);
  };

  // Helper to format text with Markdown bold and bullet points
  const renderMessageContent = (text) => {
    return text.split('\n').map((line, index) => {
      let content = line;
      
      // Headers
      if (content.startsWith('### ')) {
        return <h4 key={index} style={{ margin: '0.5rem 0 0.25rem 0', color: 'var(--accent-cyan)' }}>{content.replace('### ', '')}</h4>;
      }
      
      // Bold text mapping
      const boldRegex = /\*\*(.*?)\*\*/g;
      let parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} style={{ color: 'var(--text-primary)' }}>{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < content.length) {
        parts.push(content.substring(lastIndex));
      }
      
      const parsedLine = parts.length > 0 ? parts : content;

      // Bullet points
      if (line.startsWith('- ')) {
        return <li key={index} style={{ marginLeft: '1rem', listStyleType: 'disc' }}>{parsedLine}</li>;
      }
      if (line.startsWith('* ')) {
        return <div key={index} style={{ fontStyle: 'italic', marginTop: '0.4rem', color: 'var(--accent-amber)' }}>{parsedLine}</div>;
      }
      
      return <p key={index}>{parsedLine}</p>;
    });
  };

  return (
    <aside className={`ai-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <button
        className="ai-sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        aria-label="Toggle AI Assistant"
      >
        <ChevronRightIcon
          size={18}
          style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
        />
      </button>

      <div className="ai-header">
        <SparklesIcon size={20} style={{ color: 'var(--accent-purple)' }} />
        <div>
          <h2 className="ai-title">Nexus AI</h2>
          <p className="ai-subtitle">Integrated Life Consultant</p>
        </div>
      </div>

      <div className="ai-chat-area">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-bubble ${msg.sender === 'ai' ? 'chat-bubble-ai' : 'chat-bubble-user'}`}
          >
            {msg.sender === 'ai' ? renderMessageContent(msg.text) : <p>{msg.text}</p>}
            <span className="chat-time">{msg.timestamp}</span>
          </div>
        ))}
        {isTyping && (
          <div className="chat-bubble chat-bubble-ai" style={{ opacity: 0.6 }}>
            <span className="typing-indicator">Nexus AI is analyzing state...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="ai-suggest-actions">
        <button className="ai-action-btn" onClick={handleAnalyzeWeek}>
          <FlameIcon size={14} style={{ color: 'var(--accent-amber)' }} />
          Analyze my week
        </button>
        <button className="ai-action-btn" onClick={handleSuggestSchedule}>
          <SparklesIcon size={14} style={{ color: 'var(--accent-cyan)' }} />
          Suggest daily schedule
        </button>
      </div>

      <form className="ai-chat-input-container" onSubmit={handleSend}>
        <input
          type="text"
          className="ai-chat-input"
          placeholder="Ask AI anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="ai-send-btn">
          <SendIcon size={16} />
        </button>
      </form>
    </aside>
  );
}
