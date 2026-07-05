import React, { useState } from 'react';
import { X, ArrowRight, Check } from 'lucide-react';

export default function SettleUpModal({ members, currentUserId, onSubmit, onClose, preselectedDebt }) {
  // Pre-fill fields if a specific debt is clicked (e.g. from Balance breakdown)
  const [payer, setPayer] = useState(preselectedDebt?.from?._id || currentUserId);
  const [receiver, setReceiver] = useState(preselectedDebt?.to?._id || (members.find((m) => m._id !== currentUserId)?._id || ''));
  const [amount, setAmount] = useState(preselectedDebt?.amount || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (payer === receiver) {
      setError('Payer and receiver cannot be the same person.');
      return;
    }

    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    onSubmit({
      from: payer,
      to: receiver,
      amount: val,
      note: note || 'Settled up balances',
    });
  };

  const getPayerName = () => {
    const p = members.find((m) => m._id === payer);
    return p ? p.name : '';
  };

  const getReceiverName = () => {
    const r = members.find((m) => m._id === receiver);
    return r ? r.name : '';
  };

  return (
    <div style={styles.backdrop}>
      <div className="glass-card" style={styles.modal}>
        <div style={styles.header}>
          <h3>Record Payment</h3>
          <button onClick={onClose} style={styles.closeBtn}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.flowRow}>
            <div style={styles.userSelectCol}>
              <label className="form-label">Who Paid</label>
              <select className="form-input" value={payer} onChange={(e) => setPayer(e.target.value)}>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>{m._id === currentUserId ? 'You' : m.name}</option>
                ))}
              </select>
            </div>

            <ArrowRight size={24} color="var(--text-muted)" style={{ marginTop: '1.5rem' }} />

            <div style={styles.userSelectCol}>
              <label className="form-label">Who Received</label>
              <select className="form-input" value={receiver} onChange={(e) => setReceiver(e.target.value)}>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>{m._id === currentUserId ? 'You' : m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label className="form-label">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              required
              className="form-input"
              style={styles.amountInput}
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Notes / Memo</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. UPI transfer, Cash payment"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div style={styles.visualSummary}>
            <Check size={18} color="var(--accent-primary)" />
            <span>
              <strong>{payer === currentUserId ? 'You' : getPayerName()}</strong> paid{' '}
              <strong>{receiver === currentUserId ? 'You' : getReceiverName()}</strong>{' '}
              {amount ? `₹${parseFloat(amount).toFixed(2)}` : 'money'}
            </span>
          </div>

          <div style={styles.footer}>
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary">Save Payment</button>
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
    maxWidth: '500px',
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
  flowRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  userSelectCol: {
    flex: 1,
  },
  amountInput: {
    fontSize: '1.25rem',
    fontWeight: '700',
  },
  error: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid var(--danger)',
    borderRadius: 'var(--border-radius-md)',
    padding: '0.75rem 1rem',
    color: 'var(--danger)',
    marginBottom: '1.25rem',
    fontSize: '0.9rem',
  },
  visualSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(16, 185, 129, 0.05)',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--border-radius-md)',
    border: '1px solid rgba(16, 185, 129, 0.15)',
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
  },
};
