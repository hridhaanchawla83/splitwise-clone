import React, { useState, useEffect } from 'react';
import { Plus, X, AlertCircle } from 'lucide-react';

export default function AddExpenseForm({ members, currentUserId, onSubmit, onClose }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [splitType, setSplitType] = useState('equal');
  const [category, setCategory] = useState('other');
  const [notes, setNotes] = useState('');
  
  // Selected members map: { [userId]: boolean }
  const [selectedMembers, setSelectedMembers] = useState(
    members.reduce((acc, m) => ({ ...acc, [m._id]: true }), {})
  );

  // Exact & Percentage input states: { [userId]: string }
  const [exactAmounts, setExactAmounts] = useState({});
  const [percentages, setPercentages] = useState({});
  const [validationError, setValidationError] = useState('');

  // Reset or pre-fill exact/percent splits when amount or selections change
  useEffect(() => {
    const numSelected = Object.values(selectedMembers).filter(Boolean).length;
    if (numSelected === 0 || !amount) return;

    const val = parseFloat(amount) || 0;
    
    if (splitType === 'equal') {
      const share = (val / numSelected).toFixed(2);
      const newExact = {};
      members.forEach((m) => {
        if (selectedMembers[m._id]) {
          newExact[m._id] = share;
        }
      });
      setExactAmounts(newExact);
    } else if (splitType === 'percentage') {
      const sharePct = (100 / numSelected).toFixed(2);
      const newPct = {};
      members.forEach((m) => {
        if (selectedMembers[m._id]) {
          newPct[m._id] = sharePct;
        }
      });
      setPercentages(newPct);
    }
  }, [amount, selectedMembers, splitType, members]);

  const handleMemberToggle = (userId) => {
    setSelectedMembers((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleExactAmountChange = (userId, value) => {
    setExactAmounts((prev) => ({
      ...prev,
      [userId]: value,
    }));
  };

  const handlePercentageChange = (userId, value) => {
    setPercentages((prev) => ({
      ...prev,
      [userId]: value,
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setValidationError('Please enter a valid amount.');
      return;
    }

    const activeMemberIds = Object.keys(selectedMembers).filter((id) => selectedMembers[id]);
    if (activeMemberIds.length === 0) {
      setValidationError('Please select at least one member to split with.');
      return;
    }

    let finalSplits = [];

    if (splitType === 'equal') {
      const share = parsedAmount / activeMemberIds.length;
      finalSplits = activeMemberIds.map((userId) => ({
        user: userId,
        amount: parseFloat(share.toFixed(2)),
      }));
    } else if (splitType === 'exact') {
      let sum = 0;
      for (const userId of activeMemberIds) {
        const val = parseFloat(exactAmounts[userId]) || 0;
        sum += val;
        finalSplits.push({
          user: userId,
          amount: val,
        });
      }
      if (Math.abs(sum - parsedAmount) > 0.02) {
        setValidationError(`Sum of split amounts (₹${sum.toFixed(2)}) must equal total amount (₹${parsedAmount.toFixed(2)}).`);
        return;
      }
    } else if (splitType === 'percentage') {
      let sumPct = 0;
      for (const userId of activeMemberIds) {
        const pct = parseFloat(percentages[userId]) || 0;
        sumPct += pct;
        finalSplits.push({
          user: userId,
          percentage: pct,
          amount: parseFloat(((pct / 100) * parsedAmount).toFixed(2)),
        });
      }
      if (Math.abs(sumPct - 100) > 0.1) {
        setValidationError(`Sum of percentages (${sumPct.toFixed(1)}%) must equal 100%.`);
        return;
      }
    }

    onSubmit({
      description,
      amount: parsedAmount,
      paidBy,
      splitType,
      splits: finalSplits,
      category,
      notes,
    });
  };

  return (
    <div style={styles.backdrop}>
      <div className="glass-card" style={styles.modal}>
        <div style={styles.header}>
          <h3>Add Expense</h3>
          <button onClick={onClose} style={styles.closeBtn}><X size={20} /></button>
        </div>

        <form onSubmit={handleFormSubmit}>
          {validationError && (
            <div style={styles.errorAlert}>
              <AlertCircle size={16} />
              <span>{validationError}</span>
            </div>
          )}

          <div style={styles.grid}>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g. Flight tickets, Dinner"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                required
                className="form-input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div style={styles.grid}>
            <div className="form-group">
              <label className="form-label">Paid By</label>
              <select
                className="form-input"
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
              >
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m._id === currentUserId ? 'You' : m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="food">Food & Drinks</option>
                <option value="transport">Transport</option>
                <option value="accommodation">Accommodation</option>
                <option value="utilities">Utilities</option>
                <option value="shopping">Shopping</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Split Method</label>
            <div style={styles.tabs}>
              {['equal', 'exact', 'percentage'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSplitType(type)}
                  style={{
                    ...styles.tab,
                    ...(splitType === type ? styles.activeTab : {}),
                  }}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Split Between</label>
            <div style={styles.memberList}>
              {members.map((m) => {
                const isSelected = !!selectedMembers[m._id];
                return (
                  <div key={m._id} style={styles.memberRow}>
                    <label style={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleMemberToggle(m._id)}
                        style={styles.checkbox}
                      />
                      <span>{m._id === currentUserId ? 'You' : m.name}</span>
                    </label>

                    {isSelected && splitType === 'exact' && (
                      <div style={styles.inputWrapper}>
                        <span>₹</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          style={styles.smallInput}
                          value={exactAmounts[m._id] || ''}
                          onChange={(e) => handleExactAmountChange(m._id, e.target.value)}
                        />
                      </div>
                    )}

                    {isSelected && splitType === 'percentage' && (
                      <div style={styles.inputWrapper}>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="0"
                          style={styles.smallInput}
                          value={percentages[m._id] || ''}
                          onChange={(e) => handlePercentageChange(m._id, e.target.value)}
                        />
                        <span>%</span>
                      </div>
                    )}

                    {isSelected && splitType === 'equal' && amount && (
                      <span style={styles.splitVal}>
                        ₹{exactAmounts[m._id] || '0.00'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes (Optional)</label>
            <textarea
              className="form-input"
              rows="2"
              placeholder="Add additional details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ resize: 'none' }}
            />
          </div>

          <div style={styles.footer}>
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary">Save Expense</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(5, 8, 16, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(8px)',
  },
  modal: {
    width: '100%',
    maxWidth: '600px',
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--border-radius-lg)',
    padding: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  tabs: {
    display: 'flex',
    background: 'rgba(0,0,0,0.2)',
    borderRadius: 'var(--border-radius-md)',
    padding: '0.25rem',
    gap: '0.25rem',
  },
  tab: {
    flexGrow: 1,
    padding: '0.5rem',
    border: 'none',
    background: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  activeTab: {
    background: 'var(--accent-primary)',
    color: 'white',
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    background: 'rgba(0,0,0,0.1)',
    padding: '1rem',
    borderRadius: 'var(--border-radius-md)',
    maxHeight: '180px',
    overflowY: 'auto',
  },
  memberRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    cursor: 'pointer',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    accentColor: 'var(--accent-primary)',
  },
  inputWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--glass-border)',
    borderRadius: '6px',
    padding: '0.25rem 0.5rem',
  },
  smallInput: {
    width: '60px',
    background: 'none',
    border: 'none',
    outline: 'none',
    color: 'white',
    textAlign: 'right',
    fontSize: '0.9rem',
  },
  splitVal: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  errorAlert: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid var(--danger)',
    borderRadius: 'var(--border-radius-md)',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    color: 'var(--danger)',
    marginBottom: '1.25rem',
    fontSize: '0.9rem',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '1.5rem',
  },
};
