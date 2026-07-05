import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getDashboardAPI } from '../api';
import { Clock, Receipt, CheckCircle, HelpCircle } from 'lucide-react';

export default function Activity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await getDashboardAPI();
        setActivities(res.data.recentActivity);
      } catch (err) {
        console.error('Failed to fetch activity:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    );
  }

  return (
    <div>
      <Navbar title="Activity Feed" subtitle="Track all transactions and settlement history" />

      <div style={styles.feedWrapper}>
        {activities.length === 0 ? (
          <div className="glass-card" style={styles.emptyCard}>
            <Clock size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
            <p>No activity yet. Expenses and payments you add will show up here.</p>
          </div>
        ) : (
          <div style={styles.list}>
            {activities.map((act) => (
              <div key={act._id} className="glass-card" style={styles.item}>
                <div style={styles.iconContainer}>
                  {act.type === 'expense' ? (
                    <Receipt size={20} color="var(--accent-primary)" />
                  ) : (
                    <CheckCircle size={20} color="#3b82f6" />
                  )}
                </div>

                <div style={styles.content}>
                  <div style={styles.msg}>
                    {act.type === 'expense' ? (
                      <span>
                        <strong>{act.paidBy.name}</strong> added <strong>"{act.description}"</strong> in{' '}
                        <strong>{act.group.name}</strong>
                      </span>
                    ) : (
                      <span>
                        <strong>{act.from.name}</strong> paid <strong>{act.to.name}</strong> in{' '}
                        <strong>{act.group.name}</strong>
                      </span>
                    )}
                  </div>
                  <div style={styles.time}>
                    {new Date(act.createdAt).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>

                <div style={styles.amount}>
                  ₹{act.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '80vh',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid var(--glass-border)',
    borderTopColor: 'var(--accent-primary)',
    borderRadius: '50%',
    animation: 'spinSlow 1s linear infinite',
  },
  feedWrapper: {
    maxWidth: '800px',
    margin: '0 auto',
    marginTop: '1rem',
  },
  emptyCard: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    padding: '1.25rem 1.5rem',
  },
  iconContainer: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexGrow: 1,
  },
  msg: {
    fontSize: '0.95rem',
    color: 'var(--text-primary)',
  },
  time: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginTop: '0.25rem',
  },
  amount: {
    fontSize: '1.15rem',
    fontWeight: '700',
  },
};
