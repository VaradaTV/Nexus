// Utility to parse natural language strings and route them to tasks, finances, or biometrics.

const getRelativeDateString = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const getNextDayOfWeek = (dayName) => {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = new Date();
  const todayIndex = today.getDay();
  const targetIndex = days.indexOf(dayName.toLowerCase());
  if (targetIndex === -1) return getRelativeDateString(0);
  
  let daysToAdd = targetIndex - todayIndex;
  if (daysToAdd <= 0) daysToAdd += 7; // next week
  return getRelativeDateString(daysToAdd);
};

export const parseNLPInput = (textInput) => {
  const text = textInput.trim();
  if (!text) {
    return { success: false, feedback: 'Please type something...' };
  }

  // 1. FINANCE PARSING
  // Match expense starts with $: e.g. "$4 coffee" or "$12.5 lunch" or "$1200 rent"
  const expenseDollarRegex = /^\$(\d+(?:\.\d+)?)\s+(.+)$/i;
  // Match income starts with +: e.g. "+$50 selling desk" or "+200 consulting"
  const incomePlusRegex = /^\+(\d+(?:\.\d+)?)\s+(.+)$/i;
  // Match explicit finance commands: e.g. "income $500 salary" or "expense $15 netflix" or "invest $100 stocks"
  const explicitFinanceRegex = /^(income|expense|invest|spend)\s+\$?(\d+(?:\.\d+)?)\s+(.+)$/i;

  if (expenseDollarRegex.test(text)) {
    const [, amount, desc] = text.match(expenseDollarRegex);
    const category = autoCategorize(desc, 'Expense');
    return {
      success: true,
      type: 'finance',
      action: 'addTransaction',
      feedback: `Logged Expense: $${parseFloat(amount).toFixed(2)} for "${desc}" (Category: ${category})`,
      data: {
        type: 'Expense',
        amount: parseFloat(amount),
        description: desc,
        category,
        date: getRelativeDateString(0)
      }
    };
  }

  if (incomePlusRegex.test(text)) {
    const [, amount, desc] = text.match(incomePlusRegex);
    const category = autoCategorize(desc, 'Income');
    return {
      success: true,
      type: 'finance',
      action: 'addTransaction',
      feedback: `Logged Income: $${parseFloat(amount).toFixed(2)} from "${desc}" (Category: ${category})`,
      data: {
        type: 'Income',
        amount: parseFloat(amount),
        description: desc,
        category,
        date: getRelativeDateString(0)
      }
    };
  }

  if (explicitFinanceRegex.test(text)) {
    const [, command, amount, desc] = text.match(explicitFinanceRegex);
    const resolvedType = (command.toLowerCase() === 'income') ? 'Income' : 
                         (command.toLowerCase() === 'invest') ? 'Investment' : 'Expense';
    const category = autoCategorize(desc, resolvedType);
    return {
      success: true,
      type: 'finance',
      action: 'addTransaction',
      feedback: `Logged ${resolvedType}: $${parseFloat(amount).toFixed(2)} for "${desc}" (Category: ${category})`,
      data: {
        type: resolvedType,
        amount: parseFloat(amount),
        description: desc,
        category,
        date: getRelativeDateString(0)
      }
    };
  }

  // 2. BIOMETRIC PARSING
  // Match weight logs: "weight 180", "weight 78.5 kg"
  const weightRegex = /^weight\s+(\d+(?:\.\d+)?)\s*(?:lbs|kg)?$/i;
  // Match calories logs: "calories 2200", "cal 1800", "eat 2500"
  const caloriesRegex = /^(?:calories|cal|eat)\s+(\d+)$/i;
  // Match mood logs: "mood 9", "mood: 8"
  const moodRegex = /^mood\s*:?\s*(\d+)$/i;

  if (weightRegex.test(text)) {
    const [, weight] = text.match(weightRegex);
    return {
      success: true,
      type: 'biometric',
      action: 'logBiometric',
      feedback: `Updated weight log: ${weight} lbs`,
      data: { weight: parseFloat(weight) }
    };
  }

  if (caloriesRegex.test(text)) {
    const [, calories] = text.match(caloriesRegex);
    return {
      success: true,
      type: 'biometric',
      action: 'logBiometric',
      feedback: `Logged calorie intake: ${calories} kcal`,
      data: { calories: parseInt(calories) }
    };
  }

  if (moodRegex.test(text)) {
    const [, mood] = text.match(moodRegex);
    const moodVal = Math.max(1, Math.min(10, parseInt(mood)));
    return {
      success: true,
      type: 'biometric',
      action: 'logBiometric',
      feedback: `Logged daily mood: ${moodVal}/10`,
      data: { mood: moodVal }
    };
  }

  // 3. TASK PARSING (DEFAULT ROUTE)
  // E.g., "Buy milk tomorrow !high", "Write documentation today", "Clean room monday"
  let taskTitle = text;
  let dueDate = getRelativeDateString(0); // default to today
  let priority = 'Medium'; // default to medium

  // Parse priority: e.g. !high, !low, !medium, or !!! (high), !! (medium), ! (low)
  if (/!high\b/i.test(taskTitle) || /!!!/.test(taskTitle)) {
    priority = 'High';
    taskTitle = taskTitle.replace(/!high\b/i, '').replace(/!!!/, '');
  } else if (/!low\b/i.test(taskTitle) || (/\b!\b/.test(taskTitle) && !/!!/.test(taskTitle))) {
    priority = 'Low';
    taskTitle = taskTitle.replace(/!low\b/i, '').replace(/\b!\b/, '');
  } else if (/!medium\b/i.test(taskTitle) || /!!/.test(taskTitle)) {
    priority = 'Medium';
    taskTitle = taskTitle.replace(/!medium\b/i, '').replace(/!!/, '');
  }

  // Parse relative due dates
  if (/\btomorrow\b/i.test(taskTitle)) {
    dueDate = getRelativeDateString(1);
    taskTitle = taskTitle.replace(/\btomorrow\b/i, '');
  } else if (/\btoday\b/i.test(taskTitle)) {
    dueDate = getRelativeDateString(0);
    taskTitle = taskTitle.replace(/\btoday\b/i, '');
  } else if (/\bnext week\b/i.test(taskTitle)) {
    dueDate = getRelativeDateString(7);
    taskTitle = taskTitle.replace(/\bnext week\b/i, '');
  } else {
    // Check days of week
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    for (const d of days) {
      const regex = new RegExp(`\\bby\\s+${d}\\b|\\bon\\s+${d}\\b|\\b${d}\\b`, 'i');
      if (regex.test(taskTitle)) {
        dueDate = getNextDayOfWeek(d);
        taskTitle = taskTitle.replace(regex, '');
        break;
      }
    }
  }

  // Final cleanup of spaces
  taskTitle = taskTitle.trim().replace(/\s+/g, ' ');

  return {
    success: true,
    type: 'task',
    action: 'addTask',
    feedback: `Created Task: "${taskTitle}" (Priority: ${priority}, Due: ${dueDate})`,
    data: {
      title: taskTitle,
      description: 'Logged via Quick Capture.',
      priority,
      dueDate,
      goalId: null,
      subtasks: []
    }
  };
};

// Simple helper to auto-categorize finance transactions based on descriptions
const autoCategorize = (desc, type) => {
  const d = desc.toLowerCase();
  if (type === 'Income') {
    if (d.includes('salary') || d.includes('payroll') || d.includes('job')) return 'Salary';
    if (d.includes('freelance') || d.includes('gigs') || d.includes('contract')) return 'Freelance';
    if (d.includes('div') || d.includes('interest') || d.includes('yield')) return 'Investments';
    return 'Other Income';
  } else if (type === 'Investment') {
    if (d.includes('crypto') || d.includes('btc') || d.includes('eth')) return 'Crypto';
    if (d.includes('stock') || d.includes('spy') || d.includes('shares') || d.includes('etf')) return 'Stocks';
    if (d.includes('bond') || d.includes('treasury')) return 'Bonds';
    return 'Retirement';
  } else {
    // Expense categories
    if (d.includes('coffee') || d.includes('latte') || d.includes('starbucks') || d.includes('cafe')) return 'Coffee';
    if (d.includes('food') || d.includes('grocer') || d.includes('eat') || d.includes('restaurant') || d.includes('dinner') || d.includes('lunch') || d.includes('breakfast')) return 'Food';
    if (d.includes('rent') || d.includes('lease') || d.includes('mortgage')) return 'Rent';
    if (d.includes('shoe') || d.includes('jacket') || d.includes('shirt') || d.includes('gear')) return 'Gear';
    if (d.includes('netflix') || d.includes('spotify') || d.includes('hulu') || d.includes('movie') || d.includes('show')) return 'Entertainment';
    if (d.includes('uber') || d.includes('lyft') || d.includes('gas') || d.includes('bus') || d.includes('train') || d.includes('flight')) return 'Travel';
    if (d.includes('utility') || d.includes('electricity') || d.includes('water') || d.includes('wifi') || d.includes('internet')) return 'Utilities';
    if (d.includes('hosting') || d.includes('vercel') || d.includes('aws') || d.includes('copilot') || d.includes('cursor')) return 'Software';
    return 'Other Expense';
  }
};
