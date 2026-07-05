import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getDashboardAPI } from '../api';
import { ArrowUpRight, ArrowDownLeft, Landmark, Users, ChevronRight, Activity } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getDashboardAPI();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    );
  }

  const { totalOwed, totalOwe, net, groupSummaries, recentActivity } = data || {
    totalOwed: 0,
    totalOwe: 0,
    net: 0,
    groupSummaries: [],
    recentActivity: [],
  };

  return (
    <div>
      <Navbar title="Dashboard" subtitle="Overall summary of your shared expenses" />

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <div className="glass-card" style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>Total Balance</span>
            <Landmark size={20} color={net >= 0 ? 'var(--accent-primary)' : 'var(--danger)'} />
          </div>
          <h2 style={{ ...styles.cardValue, color: net >= 0 ? 'var(--accent-primary)' : 'var(--danger)' }}>
            {net >= 0 ? `+₹${net.toFixed(2)}` : `-₹${Math.abs(net).toFixed(2)}`}
          </h2>
          <p style={styles.cardSub}>across all groups</p>
        </div>

        <div className="glass-card" style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>You Are Owed</span>
            <ArrowUpRight size={20} color="var(--accent-primary)" />
          </div>
          <h2 style={{ ...styles.cardValue, color: 'var(--accent-primary)' }}>
            ₹{totalOwed.toFixed(2)}
          </h2>
          <p style={styles.cardSub}>people need to pay you</p>
        </div>

        <div className="glass-card" style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>You Owe</span>
            <ArrowDownLeft size={20} color="var(--danger)" />
          </div>
          <h2 style={{ ...styles.cardValue, color: 'var(--danger)' }}>
            ₹{totalOwe.toFixed(2)}
          </h2>
          <p style={styles.cardSub}>you need to pay back</p>
        </div>
      </div>

      <div className="split-layout">
        {/* Left Side: Groups List */}
        <div style={styles.leftCol}>
          <div style={styles.sectionHeader}>
            <div style={styles.secTitle}>
              <Users size={20} color="var(--accent-primary)" />
              <h3>Your Groups</h3>
            </div>
            <button onClick={() => navigate('/groups')} style={styles.textLink}>
              View All <ChevronRight size={16} />
            </button>
          </div>

          <div style={styles.groupList}>
            {groupSummaries.length === 0 ? (
              <div className="glass-card" style={styles.emptyCard}>
                <p>You are not in any groups yet.</p>
                <button onClick={() => navigate('/groups')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Create a Group
                </button>
              </div>
            ) : (
              groupSummaries.map(({ group, net: groupNet }) => (
                <div
                  key={group._id}
                  className="glass-card"
                  style={styles.groupItem}
                  onClick={() => navigate(`/groups/${group._id}`)}
                >
                  <div style={styles.groupMain}>
                    <div style={styles.groupIcon}>
                      {group.category === 'trip' ? '✈️' : group.category === 'home' ? '🏠' : '🍔'}
                    </div>
                    <div>
                      <h4 style={styles.groupName}>{group.name}</h4>
                      <p style={styles.groupDesc}>{group.members.length} members</p>
                    </div>
                  </div>

                  <div style={styles.groupBalance}>
                    {groupNet > 0 ? (
                      <span style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>
                        Owed: +₹{groupNet.toFixed(2)}
                      </span>
                    ) : groupNet < 0 ? (
                      <span style={{ color: 'var(--danger)', fontWeight: '600' }}>
                        Owe: -₹{Math.abs(groupNet).toFixed(2)}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>Settled Up</span>
                    )}
                    <ChevronRight size={18} color="var(--text-muted)" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Recent Activity */}
        <div style={styles.rightCol}>
          <div style={styles.secTitle}>
            <Activity size={20} color="var(--accent-primary)" />
            <h3>Recent Activity</h3>
          </div>

          <div style={styles.activityFeed}>
            {recentActivity.length === 0 ? (
              <div className="glass-card" style={styles.emptyCard}>
                <p>No recent activity.</p>
              </div>
            ) : (
              recentActivity.map((act) => (
                <div key={act._id} className="glass-card" style={styles.activityItem}>
                  <div style={styles.activityHeader}>
                    <span style={styles.activityDot}></span>
                    <span style={styles.activityTime}>
                      {new Date(act.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {act.type === 'expense' ? (
                    <p style={styles.activityText}>
                      <strong>{act.paidBy.name}</strong> added "<strong>{act.description}</strong>" inside{' '}
                      <strong>{act.group.name}</strong> (₹{act.amount.toFixed(2)})
                    </p>
                  ) : (
                    <p style={styles.activityText}>
                      <strong>{act.from.name}</strong> settled up with <strong>{act.to.name}</strong> inside{' '}
                      <strong>{act.group.name}</strong> (₹{act.amount.toFixed(2)})
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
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
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2.5rem',
  },
  card: {
    padding: '1.75rem',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  cardLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: '0.05em',
  },
  cardValue: {
    fontSize: '2.25rem',
    fontWeight: '800',
    letterSpacing: '-0.02em',
    marginBottom: '0.25rem',
  },
  cardSub: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  leftCol: {
    flex: 3,
  },
  rightCol: {
    flex: 2,
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
  },
  secTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.25rem',
  },
  textLink: {
    background: 'none',
    border: 'none',
    color: 'var(--accent-primary)',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    cursor: 'pointer',
  },
  groupList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  groupItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.25rem',
    cursor: 'pointer',
  },
  groupMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  groupIcon: {
    fontSize: '1.5rem',
    background: 'rgba(255,255,255,0.03)',
    width: '45px',
    height: '45px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupName: {
    fontSize: '1.05rem',
    fontWeight: '600',
  },
  groupDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  groupBalance: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.95rem',
  },
  emptyCard: {
    textAlign: 'center',
    padding: '2.5rem',
    color: 'var(--text-secondary)',
  },
  activityFeed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  activityItem: {
    padding: '1rem 1.25rem',
    borderRadius: 'var(--border-radius-md)',
  },
  activityHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  activityDot: {
    width: '6px',
    height: '6px',
    background: 'var(--accent-primary)',
    borderRadius: '50%',
  },
  activityTime: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  activityText: {
    fontSize: '0.85rem',
    lineHeight: '1.4',
  },
};
