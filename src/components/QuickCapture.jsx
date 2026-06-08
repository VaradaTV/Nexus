import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { parseNLPInput } from '../utils/nlpParser';
import { SparklesIcon } from './Icons';

const PLACEHOLDERS = [
  'Buy milk tomorrow',
  '$4.50 macchiato coffee',
  'weight 178.5',
  'mood 9',
  'income $150 freelance work',
  'calories 2200',
  'Read book next week !high',
  'invest $200 stocks index fund'
];

export default function QuickCapture() {
  const { addTask, addTransaction, logBiometric, addToast } = useApp();
  const [input, setInput] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  // Parse in real-time to show interactive feedback preview
  const parsedPreview = (() => {
    if (!input.trim()) return null;
    const result = parseNLPInput(input);
    return result.success ? result.feedback : null;
  })();

  // Rotate placeholder examples
  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const result = parseNLPInput(input);
    if (result.success) {
      // Route to correct operation based on actions
      if (result.action === 'addTask') {
        addTask(result.data);
      } else if (result.action === 'addTransaction') {
        addTransaction(result.data);
      } else if (result.action === 'logBiometric') {
        logBiometric(result.data);
      }
      setInput('');
    } else {
      addToast(result.feedback, 'warning');
    }
  };

  return (
    <div className="quick-capture-container">
      <form onSubmit={handleSubmit}>
        <div className="quick-capture-box">
          <SparklesIcon className="quick-capture-icon" size={20} style={{ color: 'var(--accent-purple)' }} />
          <input
            type="text"
            className="quick-capture-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Quick Capture (e.g. "${PLACEHOLDERS[placeholderIndex]}")`}
          />
          <span className="quick-capture-enter-badge">↵ Enter</span>
        </div>
      </form>

      {parsedPreview ? (
        <div className="nlp-suggestion-text" style={{ color: 'var(--accent-cyan)' }}>
          ✨ Ready to route: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{parsedPreview}</span>
        </div>
      ) : (
        <div className="nlp-suggestion-text" style={{ opacity: 0.6 }}>
          💡 Type to add tasks, log cash items, or record daily weight, mood, and calorie biometrics.
        </div>
      )}
    </div>
  );
}
