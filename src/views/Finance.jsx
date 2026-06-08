import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlusIcon, TrashIcon, ArrowUpRightIcon, ArrowDownLeftIcon, TrendingUpIcon } from '../components/Icons';

export default function Finance() {
  const {
    finances,
    addTransaction,
    deleteTransaction,
    getMonthlyNetStats,
    getCurrencySymbol,
    displayCurrency,
    setDisplayCurrency
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [txType, setTxType] = useState('Expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Food');
  const [txCurrency, setTxCurrency] = useState('USD');
  const [txDesc, setTxDesc] = useState('');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0]);

  const stats = getMonthlyNetStats();
  const symbol = getCurrencySymbol(displayCurrency);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!txAmount || parseFloat(txAmount) <= 0) return;

    addTransaction({
      type: txType,
      amount: parseFloat(txAmount),
      category: txCategory,
      description: txDesc || txCategory,
      date: txDate,
      currency: txCurrency
    });

    setTxAmount('');
    setTxDesc('');
    setTxCurrency('USD');
    setShowAddModal(false);
  };

  const getCategories = (type) => {
    if (type === 'Income') return ['Salary', 'Freelance', 'Investments', 'Other Income'];
    if (type === 'Investment') return ['Stocks', 'Crypto', 'Bonds', 'Real Estate', 'Retirement'];
    return ['Food', 'Rent', 'Gear', 'Coffee', 'Entertainment', 'Travel', 'Utilities', 'Software', 'Other Expense'];
  };

  return (
    <div className="finance-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-title-section" style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Finance</h1>
          <p className="page-subtitle">Track income, expenses, and investments contextually.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* Display Currency selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Display Currency:</span>
            <select
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value)}
              className="form-control"
              style={{
                padding: '0.3rem 0.5rem',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <PlusIcon size={16} /> Log Transaction
          </button>
        </div>
      </div>

      {/* Net Worth & Financial Health Bar */}
      <div className="finance-stats-row">
        <div className="glass-panel text-center" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-25px',
            right: '-25px',
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, var(--accent-purple-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', zIndex: 1 }}>
            Current Balance (Net)
          </span>
          <span style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-purple)', marginTop: '0.25rem', zIndex: 1 }}>
            {symbol}{stats.netWorth.toFixed(2)}
          </span>
        </div>

        <div className="glass-panel text-center" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-25px',
            right: '-25px',
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, var(--accent-emerald-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', zIndex: 1 }}>
            Monthly Income
          </span>
          <span style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-emerald)', marginTop: '0.25rem', zIndex: 1 }}>
            {symbol}{stats.income.toFixed(2)}
          </span>
        </div>

        <div className="glass-panel text-center" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-25px',
            right: '-25px',
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, var(--accent-rose-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', zIndex: 1 }}>
            Monthly Expenses
          </span>
          <span style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-rose)', marginTop: '0.25rem', zIndex: 1 }}>
            {symbol}{stats.expenses.toFixed(2)}
          </span>
        </div>

        <div className="glass-panel text-center" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: '-25px',
            right: '-25px',
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, var(--accent-cyan-glow) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none'
          }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', zIndex: 1 }}>
            Savings Rate
          </span>
          <span style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-cyan)', marginTop: '0.25rem', zIndex: 1 }}>
            {stats.savingsRate}%
          </span>
        </div>
      </div>

      {/* Transaction Table ledger */}
      <div className="glass-panel" style={{ flex: 1 }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>Transaction Details</h2>
        <div className="ledger-table-container">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {finances.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.date}</td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '0.2rem 0.5rem',
                        borderRadius: '6px',
                        background:
                          tx.type === 'Income'
                            ? 'rgba(16, 185, 129, 0.1)'
                            : tx.type === 'Investment'
                            ? 'var(--accent-amber-glow)'
                            : 'rgba(244, 63, 94, 0.1)',
                        color:
                          tx.type === 'Income'
                            ? 'var(--accent-emerald)'
                            : tx.type === 'Investment'
                            ? 'var(--accent-amber)'
                            : 'var(--accent-rose)'
                      }}
                    >
                      {tx.type === 'Income' && <ArrowUpRightIcon size={12} />}
                      {tx.type === 'Expense' && <ArrowDownLeftIcon size={12} />}
                      {tx.type === 'Investment' && <TrendingUpIcon size={12} />}
                      {tx.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{tx.category}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{tx.description}</td>
                  <td
                    className={`tx-amount ${
                      tx.type === 'Income'
                        ? 'tx-income'
                        : tx.type === 'Investment'
                        ? 'tx-investment'
                        : 'tx-expense'
                    }`}
                  >
                    {tx.type === 'Income' ? '+' : tx.type === 'Investment' ? '◆' : '-'}
                    {getCurrencySymbol(tx.currency || 'USD')}{tx.amount.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      onClick={() => deleteTransaction(tx.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                      title="Delete Transaction"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {finances.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
                    No ledger entries logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Transaction Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Log Financial Transaction</h3>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Flow Type</label>
                <select
                  className="form-control"
                  value={txType}
                  onChange={(e) => {
                    setTxType(e.target.value);
                    setTxCategory(getCategories(e.target.value)[0]);
                  }}
                >
                  <option>Expense</option>
                  <option>Income</option>
                  <option>Investment</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '1.15rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Currency</label>
                  <select
                    className="form-control"
                    value={txCurrency}
                    onChange={(e) => setTxCurrency(e.target.value)}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.01"
                    placeholder="0.00"
                    className="form-control"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="form-control"
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                >
                  {getCategories(txType).map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly grocery trip"
                  className="form-control"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  required
                  className="form-control"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
