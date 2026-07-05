import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ExpenseCard from '../components/ExpenseCard';
import AddExpenseForm from '../components/AddExpenseForm';
import SettleUpModal from '../components/SettleUpModal';
import {
  getGroupAPI,
  getExpensesAPI,
  getBalancesAPI,
  createExpenseAPI,
  deleteExpenseAPI,
  settleUpAPI,
  searchUsersAPI,
  addMemberAPI,
  deleteGroupAPI,
} from '../api';
import { Plus, ArrowLeft, Trash2, Users, Search, DollarSign, ListFilter, Activity, TrendingUp, UserPlus, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function GroupDetail() {
  const { id: groupId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState({ debts: [], net: [] });
  const [activities, setActivities] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('expenses'); // 'expenses', 'balances', 'activity'

  // Modals state
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showSettleUp, setShowSettleUp] = useState(false);
  const [preselectedDebt, setPreselectedDebt] = useState(null);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  // Search members state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [addingMember, setAddingMember] = useState(false);

  const fetchAllData = async () => {
    try {
      const [groupRes, expRes, balRes] = await Promise.all([
        getGroupAPI(groupId),
        getExpensesAPI(groupId),
        getBalancesAPI(groupId),
      ]);
      setGroup(groupRes.data.group);
      setExpenses(expRes.data.expenses);
      setBalances(balRes.data);
    } catch (err) {
      console.error('Failed to load group details:', err);
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [groupId]);

  // Search member input trigger
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const delay = setTimeout(async () => {
      try {
        const res = await searchUsersAPI(searchQuery);
        // Exclude members already in group
        const existingIds = group.members.map((m) => m._id);
        const filtered = res.data.users.filter((u) => !existingIds.includes(u._id));
        setSearchResults(filtered);
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [searchQuery]);

  const handleAddExpense = async (formData) => {
    try {
      await createExpenseAPI(groupId, formData);
      setShowAddExpense(false);
      fetchAllData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to add expense');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      await deleteExpenseAPI(expenseId);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSettleUp = async (settlementData) => {
    try {
      await settleUpAPI(groupId, settlementData);
      setShowSettleUp(false);
      setPreselectedDebt(null);
      fetchAllData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to register payment');
    }
  };

  const handleAddMemberSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setAddingMember(true);
    try {
      await addMemberAPI(groupId, selectedUser._id);
      setSelectedUser(null);
      setSearchQuery('');
      setShowAddMemberModal(false);
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm('Delete group? This deletes all associated expenses and settlements forever!')) return;
    try {
      await deleteGroupAPI(groupId);
      navigate('/groups');
    } catch (err) {
      console.error(err);
    }
  };

  const openSettleWithDebt = (debt) => {
    setPreselectedDebt(debt);
    setShowSettleUp(true);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    );
  }

  // Calculate my balance in this group
  let myNet = 0;
  if (balances?.net && currentUser) {
    const entry = balances.net.find((n) => n.user?._id === currentUser._id);
    myNet = entry ? entry.balance : 0;
  }

  return (
    <div>
      <div style={styles.backHeader}>
        <button onClick={() => navigate('/groups')} style={styles.backBtn}>
          <ArrowLeft size={18} /> Back to Groups
        </button>
        {group.createdBy._id === currentUser?._id && (
          <button onClick={handleDeleteGroup} style={styles.delGrpBtn} title="Delete Group">
            <Trash2 size={16} /> Delete Group
          </button>
        )}
      </div>

      <div style={styles.titleRow}>
        <div>
          <h2 style={styles.title}>{group.name}</h2>
          <p style={styles.subtitle}>{group.description || 'Shared bills and settlements'}</p>
        </div>

        <div style={styles.actionBtns}>
          <button onClick={() => setShowAddExpense(true)} className="btn btn-primary">
            <Plus size={18} /> Add Expense
          </button>
          <button onClick={() => { setPreselectedDebt(null); setShowSettleUp(true); }} className="btn btn-secondary">
            <DollarSign size={18} /> Settle Up
          </button>
        </div>
      </div>

      {/* Balance Banner summary */}
      <div className="glass-card" style={styles.banner}>
        <div>
          <span style={styles.bannerLabel}>Your Net Group Balance</span>
          <h3 style={{ ...styles.bannerValue, color: myNet > 0 ? 'var(--accent-primary)' : myNet < 0 ? 'var(--danger)' : 'var(--text-secondary)' }}>
            {myNet > 0 ? `You are owed ₹${myNet.toFixed(2)}` : myNet < 0 ? `You owe ₹${Math.abs(myNet).toFixed(2)}` : 'You are settled up'}
          </h3>
        </div>
        <div style={styles.membersAvatars}>
          {group.members.slice(0, 5).map((m) => (
            <div
              key={m._id}
              style={{ ...styles.stackedAvatar, backgroundColor: m.avatarColor }}
              title={m.name}
            >
              {m.name.charAt(0).toUpperCase()}
            </div>
          ))}
          {group.members.length > 5 && (
            <div style={styles.avatarMore}>+{group.members.length - 5}</div>
          )}
        </div>
      </div>

      <div style={styles.detailLayout}>
        {/* Left column: tabs content */}
        <div style={styles.leftCol}>
          {/* Tab Selector */}
          <div style={styles.tabsContainer}>
            <button
              onClick={() => setActiveTab('expenses')}
              style={{ ...styles.tab, ...(activeTab === 'expenses' ? styles.activeTab : {}) }}
            >
              <ListFilter size={16} /> Expenses
            </button>
            <button
              onClick={() => setActiveTab('balances')}
              style={{ ...styles.tab, ...(activeTab === 'balances' ? styles.activeTab : {}) }}
            >
              <TrendingUp size={16} /> Balances
            </button>
          </div>

          {/* Render Tab Contents */}
          {activeTab === 'expenses' && (
            <div style={styles.tabContent}>
              {expenses.length === 0 ? (
                <div className="glass-card" style={styles.emptyContent}>
                  <p>No expenses recorded in this group yet.</p>
                  <button onClick={() => setShowAddExpense(true)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                    Add First Expense
                  </button>
                </div>
              ) : (
                expenses.map((expense) => (
                  <ExpenseCard
                    key={expense._id}
                    expense={expense}
                    onDelete={handleDeleteExpense}
                  />
                ))
              )}
            </div>
          )}

          {activeTab === 'balances' && (
            <div style={styles.tabContent}>
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h4 style={{ marginBottom: '1.5rem', fontWeight: '700' }}>Simplified Debts</h4>
                {balances.debts.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)' }}>Everyone is fully settled up in this group!</p>
                ) : (
                  <div style={styles.debtList}>
                    {balances.debts.map((debt, index) => (
                      <div key={index} style={styles.debtItem}>
                        <div style={styles.debtMain}>
                          <div style={{ ...styles.smallAvatar, backgroundColor: debt.from.avatarColor }}>
                            {debt.from.name.charAt(0).toUpperCase()}
                          </div>
                          <span>
                            <strong>{debt.from._id === currentUser?._id ? 'You' : debt.from.name}</strong> owes{' '}
                            <strong>{debt.to._id === currentUser?._id ? 'you' : debt.to.name}</strong>
                          </span>
                        </div>
                        <div style={styles.debtRight}>
                          <span style={styles.debtAmt}>₹{debt.amount.toFixed(2)}</span>
                          <button
                            onClick={() => openSettleWithDebt(debt)}
                            className="btn btn-secondary"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                          >
                            Settle
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Group members panel */}
        <div style={styles.rightCol}>
          <div className="glass-card" style={styles.sidePanel}>
            <div style={styles.panelHeader}>
              <Users size={18} color="var(--accent-primary)" />
              <h4>Group Members ({group.members.length})</h4>
            </div>

            <div style={styles.memberList}>
              {group.members.map((m) => (
                <div key={m._id} style={styles.memberRow}>
                  <div style={{ ...styles.avatarCircle, backgroundColor: m.avatarColor }}>
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flexGrow: 1, overflow: 'hidden' }}>
                    <div style={styles.memberName}>{m.name}</div>
                    <div style={styles.memberEmail}>{m.email}</div>
                  </div>
                  {m._id === group.createdBy._id && (
                    <span style={styles.creatorTag}>Admin</span>
                  )}
                </div>
              ))}
            </div>

            {group.createdBy._id === currentUser?._id && (
              <button
                onClick={() => setShowAddMemberModal(true)}
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '1.25rem' }}
              >
                <UserPlus size={16} /> Add Member
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddExpense && (
        <AddExpenseForm
          members={group.members}
          currentUserId={currentUser?._id}
          onSubmit={handleAddExpense}
          onClose={() => setShowAddExpense(false)}
        />
      )}

      {/* Settle Up Modal */}
      {showSettleUp && (
        <SettleUpModal
          members={group.members}
          currentUserId={currentUser?._id}
          preselectedDebt={preselectedDebt}
          onSubmit={handleSettleUp}
          onClose={() => { setShowSettleUp(false); setPreselectedDebt(null); }}
        />
      )}

      {/* Add Member Modal */}
      {showAddMemberModal && (
        <div style={styles.backdrop}>
          <div className="glass-card" style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3>Add Group Member</h3>
              <button onClick={() => setShowAddMemberModal(false)} style={styles.closeBtn}><X size={20} /></button>
            </div>

            <form onSubmit={handleAddMemberSubmit}>
              <div className="form-group">
                <label className="form-label">Search Users</label>
                <div style={styles.searchBox}>
                  <Search size={18} color="var(--text-muted)" />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    style={styles.searchInput}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Autocomplete */}
                {searchResults.length > 0 && (
                  <div style={styles.resultsDropdown}>
                    {searchResults.map((usr) => (
                      <div
                        key={usr._id}
                        style={styles.resultItem}
                        onClick={() => setSelectedUser(usr)}
                      >
                        <div style={{ ...styles.avatarCircle, backgroundColor: usr.avatarColor }}>
                          {usr.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flexGrow: 1 }}>
                          <div>{usr.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{usr.email}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedUser && (
                <div style={styles.selectionSummary}>
                  <Check size={18} color="var(--accent-primary)" />
                  <span>Selected user: <strong>{selectedUser.name}</strong> ({selectedUser.email})</span>
                </div>
              )}

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowAddMemberModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={addingMember || !selectedUser} className="btn btn-primary">
                  {addingMember ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  backHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    fontSize: '0.95rem',
  },
  delGrpBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.9rem',
    '&:hover': {
      color: 'var(--danger)',
    },
  },
  titleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    letterSpacing: '-0.03em',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    marginTop: '0.25rem',
  },
  actionBtns: {
    display: 'flex',
    gap: '1rem',
  },
  banner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem 2rem',
    background: 'rgba(19, 28, 46, 0.4)',
    marginBottom: '2rem',
  },
  bannerLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: '0.05em',
  },
  bannerValue: {
    fontSize: '1.4rem',
    fontWeight: '700',
    marginTop: '0.25rem',
  },
  membersAvatars: {
    display: 'flex',
    alignItems: 'center',
  },
  stackedAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    color: 'white',
    fontSize: '0.85rem',
    border: '2px solid var(--bg-primary)',
    marginLeft: '-8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  avatarMore: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'var(--bg-tertiary)',
    border: '2px solid var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    marginLeft: '-8px',
    fontWeight: '600',
  },
  detailLayout: {
    display: 'flex',
    gap: '2rem',
  },
  leftCol: {
    flex: 3,
  },
  rightCol: {
    flex: 1.2,
  },
  tabsContainer: {
    display: 'flex',
    gap: '0.5rem',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '0.5rem',
    marginBottom: '1.5rem',
  },
  tab: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.25rem',
    border: 'none',
    background: 'none',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    cursor: 'pointer',
    borderRadius: 'var(--border-radius-md)',
  },
  activeTab: {
    background: 'var(--bg-secondary)',
    color: 'var(--accent-primary)',
    borderBottom: '2px solid var(--accent-primary)',
  },
  tabContent: {
    animation: 'fadeIn 0.3s ease forwards',
  },
  emptyContent: {
    textAlign: 'center',
    padding: '4rem 2rem',
    color: 'var(--text-secondary)',
  },
  debtList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  debtItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.25rem',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--border-radius-md)',
  },
  debtMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  smallAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    color: 'white',
    fontSize: '0.85rem',
  },
  debtRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  debtAmt: {
    fontSize: '1.1rem',
    fontWeight: '700',
  },
  sidePanel: {
    padding: '1.5rem',
  },
  panelHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.25rem',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '0.75rem',
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  memberRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  avatarCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    color: 'white',
    fontSize: '0.9rem',
  },
  memberName: {
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  memberEmail: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  creatorTag: {
    fontSize: '0.7rem',
    background: 'var(--accent-glow)',
    border: '1px solid var(--accent-primary)',
    color: 'var(--accent-primary)',
    padding: '0.15rem 0.4rem',
    borderRadius: '4px',
    fontWeight: '600',
  },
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
    maxWidth: '440px',
    background: 'var(--bg-secondary)',
    padding: '2rem',
  },
  modalHeader: {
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
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--border-radius-md)',
    padding: '0.75rem 1rem',
  },
  searchInput: {
    background: 'none',
    border: 'none',
    outline: 'none',
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
    width: '100%',
  },
  resultsDropdown: {
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--border-radius-md)',
    marginTop: '0.5rem',
    maxHeight: '150px',
    overflowY: 'auto',
  },
  resultItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.6rem 0.85rem',
    cursor: 'pointer',
    '&:hover': {
      background: 'rgba(255,255,255,0.03)',
    },
  },
  selectionSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(16, 185, 129, 0.05)',
    padding: '0.75rem',
    borderRadius: 'var(--border-radius-md)',
    border: '1px solid rgba(16, 185, 129, 0.15)',
    fontSize: '0.85rem',
    marginTop: '0.75rem',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '1.5rem',
  },
};
