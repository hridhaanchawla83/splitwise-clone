import React, { useState } from 'react';
import { Trash2, Calendar, User, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ExpenseCard({ expense, onDelete }) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);

  const isPayer = expense.paidBy._id === user?._id;
  const mySplit = expense.splits.find((s) => s.user._id === user?._id);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'food': return '#ef4444';
      case 'transport': return '#3b82f6';
      case 'accommodation': return '#8b5cf6';
      case 'utilities': return '#f59e0b';
      case 'shopping': return '#ec4899';
      default: return '#64748b';
    }
  };

  return (
    <div className="glass-card" style={styles.card}>
      <div style={styles.mainInfo}>
        <div style={{ ...styles.categoryBadge, backgroundColor: getCategoryColor(expense.category) }}>
          {expense.category ? expense.category.charAt(0).toUpperCase() : 'O'}
        </div>

        <div style={styles.descCol}>
          <h4 style={styles.description}>{expense.description}</h4>
          <div style={styles.metaRow}>
            <span style={styles.metaItem}>
              <User size={14} /> Paid by {isPayer ? 'You' : expense.paidBy.name}
            </span>
            <span style={styles.metaItem}>
              <Calendar size={14} /> {formatDate(expense.date)}
            </span>
          </div>
        </div>

        <div style={styles.amountCol}>
          <span style={styles.totalAmount}>₹{expense.amount.toFixed(2)}</span>
          {isPayer ? (
            <span style={styles.owedGreen}>
              You lent ₹{(expense.amount - (mySplit?.amount || 0)).toFixed(2)}
            </span>
          ) : mySplit ? (
            <span style={styles.owedRed}>
              You owe ₹{mySplit.amount.toFixed(2)}
            </span>
          ) : (
            <span style={styles.owedGray}>Not involved</span>
          )}
        </div>

        <div style={styles.actionCol}>
          <button onClick={() => setExpanded(!expanded)} style={styles.expandBtn}>
            {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          {expense.createdBy._id === user?._id && (
            <button onClick={() => onDelete(expense._id)} style={styles.deleteBtn} title="Delete Expense">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div style={styles.expandedSection}>
          <h5 style={styles.splitHeader}>Split details ({expense.splitType}):</h5>
          <div style={styles.splitList}>
            {expense.splits.map((split) => (
              <div key={split._id} style={styles.splitItem}>
                <div style={styles.splitUser}>
                  <div style={{ ...styles.smallAvatar, backgroundColor: split.user.avatarColor || '#3b82f6' }}>
                    {split.user.name.charAt(0).toUpperCase()}
                  </div>
                  <span>{split.user._id === user?._id ? 'You' : split.user.name}</span>
                </div>
                <span style={styles.splitAmt}>
                  ₹{split.amount.toFixed(2)}
                  {expense.splitType === 'percentage' && split.percentage && ` (${split.percentage}%)`}
                </span>
              </div>
            ))}
          </div>
          {expense.notes && (
            <div style={styles.notesBox}>
              <strong>Notes:</strong> {expense.notes}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    marginBottom: '1rem',
    padding: '1.25rem',
    borderRadius: 'var(--border-radius-md)',
  },
  mainInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  categoryBadge: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '1.2rem',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
  },
  descCol: {
    flexGrow: 1,
  },
  description: {
    fontSize: '1.1rem',
    fontWeight: '600',
  },
  metaRow: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.25rem',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  amountCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    minWidth: '120px',
  },
  totalAmount: {
    fontSize: '1.15rem',
    fontWeight: '700',
  },
  owedGreen: {
    fontSize: '0.8rem',
    color: 'var(--accent-primary)',
    fontWeight: '600',
  },
  owedRed: {
    fontSize: '0.8rem',
    color: 'var(--danger)',
    fontWeight: '600',
  },
  owedGray: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  actionCol: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  expandBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '0.25rem',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '0.25rem',
    '&:hover': {
      color: 'var(--danger)',
    },
  },
  expandedSection: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--glass-border)',
    animation: 'fadeIn 0.2s ease forwards',
  },
  splitHeader: {
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: '0.5rem',
    letterSpacing: '0.05em',
  },
  splitList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '0.75rem',
  },
  splitItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.02)',
    padding: '0.5rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid var(--glass-border)',
  },
  splitUser: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.85rem',
  },
  smallAvatar: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '0.7rem',
    fontWeight: '700',
  },
  splitAmt: {
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  notesBox: {
    marginTop: '0.75rem',
    padding: '0.5rem 0.75rem',
    background: 'rgba(245, 158, 11, 0.05)',
    borderLeft: '3px solid var(--warning)',
    borderRadius: '4px',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
};
