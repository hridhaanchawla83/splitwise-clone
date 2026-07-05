import React from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldAlert, LogOut, CheckCircle } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <div>
      <Navbar title="My Profile" subtitle="Manage your account preferences and info" />

      <div style={styles.container}>
        {user && (
          <div className="glass-card" style={styles.card}>
            <div style={styles.avatarSection}>
              <div style={{ ...styles.bigAvatar, backgroundColor: user.avatarColor }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h3>{user.name}</h3>
              <p>{user.email}</p>
            </div>

            <div style={styles.detailsList}>
              <div style={styles.detailRow}>
                <div style={styles.detailLeft}>
                  <User size={18} color="var(--text-muted)" />
                  <span>Full Name</span>
                </div>
                <strong>{user.name}</strong>
              </div>

              <div style={styles.detailRow}>
                <div style={styles.detailLeft}>
                  <Mail size={18} color="var(--text-muted)" />
                  <span>Email Address</span>
                </div>
                <strong>{user.email}</strong>
              </div>

              <div style={styles.detailRow}>
                <div style={styles.detailLeft}>
                  <CheckCircle size={18} color="var(--accent-primary)" />
                  <span>Account Status</span>
                </div>
                <span style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>Active / Verified</span>
              </div>
            </div>

            <div style={styles.footerAction}>
              <button onClick={logout} className="btn btn-danger" style={{ width: '100%' }}>
                <LogOut size={18} /> Sign Out of All Sessions
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '550px',
    margin: '0 auto',
    marginTop: '1.5rem',
  },
  card: {
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '2rem',
    textAlign: 'center',
  },
  bigAvatar: {
    width: '96px',
    height: '96px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '2.5rem',
    fontWeight: '800',
    marginBottom: '1rem',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
    border: '4px solid var(--glass-border)',
  },
  detailsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    background: 'rgba(0,0,0,0.15)',
    padding: '1.25rem',
    borderRadius: 'var(--border-radius-md)',
    border: '1px solid var(--glass-border)',
    marginBottom: '2rem',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid var(--glass-border)',
    '&:last-child': {
      borderBottom: 'none',
      paddingBottom: 0,
    },
  },
  detailLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
  },
  footerAction: {
    marginTop: '1rem',
  },
};
