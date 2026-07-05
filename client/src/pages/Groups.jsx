import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getGroupsAPI, createGroupAPI, searchUsersAPI } from '../api';
import { Plus, X, Search, Check, Folder } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create group form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('other');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const fetchGroups = async () => {
    try {
      const res = await getGroupsAPI();
      setGroups(res.data.groups);
    } catch (err) {
      console.error('Failed to load groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  // Search users callback
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await searchUsersAPI(searchQuery);
        setSearchResults(res.data.users);
      } catch (err) {
        console.error(err);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const toggleSelectMember = (user) => {
    const isSelected = selectedMembers.some((m) => m._id === user._id);
    if (isSelected) {
      setSelectedMembers(selectedMembers.filter((m) => m._id !== user._id));
    } else {
      setSelectedMembers([...selectedMembers, user]);
    }
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError('');

    try {
      const memberIds = selectedMembers.map((m) => m._id);
      await createGroupAPI({ name, description, category, memberIds });
      setShowCreateModal(false);
      setName('');
      setDescription('');
      setCategory('other');
      setSelectedMembers([]);
      fetchGroups();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create group');
    } finally {
      setSubmitting(false);
    }
  };

  const getCatIcon = (cat) => {
    switch (cat) {
      case 'trip': return '✈️';
      case 'home': return '🏠';
      case 'food': return '🍔';
      case 'work': return '💼';
      default: return '📦';
    }
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <Navbar title="Groups" subtitle="Manage your expense sharing groups" />
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
          <Plus size={18} /> Create Group
        </button>
      </div>

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
        </div>
      ) : groups.length === 0 ? (
        <div className="glass-card" style={styles.emptyContainer}>
          <Folder size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3>No groups yet</h3>
          <p style={{ margin: '0.5rem 0 1.5rem' }}>Create a group to start splitting bills and tracking balances.</p>
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            Create Group
          </button>
        </div>
      ) : (
        <div style={styles.grid}>
          {groups.map((group) => (
            <div
              key={group._id}
              className="glass-card"
              style={styles.card}
              onClick={() => navigate(`/groups/${group._id}`)}
            >
              <div style={styles.cardMain}>
                <div style={styles.catIcon}>{getCatIcon(group.category)}</div>
                <div>
                  <h3 style={styles.groupName}>{group.name}</h3>
                  <p style={styles.groupDesc}>{group.description || 'Shared splits'}</p>
                </div>
              </div>

              <div style={styles.cardFooter}>
                <span style={styles.memberCount}>{group.members.length} members</span>
                <span style={styles.createdBy}>Created by {group.createdBy._id === currentUser?._id ? 'you' : group.createdBy.name}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateModal && (
        <div style={styles.backdrop}>
          <div className="glass-card" style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3>Create New Group</h3>
              <button onClick={() => setShowCreateModal(false)} style={styles.closeBtn}><X size={20} /></button>
            </div>

            {error && <div style={styles.error}>{error}</div>}

            <form onSubmit={handleCreateGroup}>
              <div className="form-group">
                <label className="form-label">Group Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Goa Trip, Roomies 402"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Shared expenses for summer vacation"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="trip">Trip / Travel</option>
                  <option value="home">Home / Utilities</option>
                  <option value="food">Food & Dining</option>
                  <option value="work">Project / Work</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Members Selection */}
              <div className="form-group">
                <label className="form-label">Add Members</label>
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

                {/* Search Results Dropdown */}
                {searchResults.length > 0 && (
                  <div style={styles.resultsDropdown}>
                    {searchResults.map((usr) => (
                      <div
                        key={usr._id}
                        style={styles.resultItem}
                        onClick={() => toggleSelectMember(usr)}
                      >
                        <div style={{ ...styles.avatar, backgroundColor: usr.avatarColor }}>
                          {usr.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flexGrow: 1 }}>
                          <div>{usr.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{usr.email}</div>
                        </div>
                        {selectedMembers.some((m) => m._id === usr._id) && (
                          <Check size={16} color="var(--accent-primary)" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Selected Members list */}
                {selectedMembers.length > 0 && (
                  <div style={styles.selectedList}>
                    {selectedMembers.map((m) => (
                      <div key={m._id} style={styles.selectedChip}>
                        <span>{m.name}</span>
                        <button type="button" onClick={() => toggleSelectMember(m)} style={styles.chipRemove}>
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Creating...' : 'Create Group'}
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
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid var(--glass-border)',
    borderTopColor: 'var(--accent-primary)',
    borderRadius: '50%',
    animation: 'spinSlow 1s linear infinite',
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 2rem',
    textAlign: 'center',
    marginTop: '2rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
    marginTop: '1.5rem',
  },
  card: {
    padding: '1.5rem',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '160px',
  },
  cardMain: {
    display: 'flex',
    gap: '1.25rem',
    alignItems: 'flex-start',
  },
  catIcon: {
    fontSize: '2rem',
    background: 'rgba(255,255,255,0.03)',
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--glass-border)',
  },
  groupName: {
    fontSize: '1.2rem',
    fontWeight: '700',
    marginBottom: '0.25rem',
  },
  groupDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    borderTop: '1px solid var(--glass-border)',
    paddingTop: '1rem',
    marginTop: '1rem',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  memberCount: {
    fontWeight: '600',
  },
  createdBy: {
    fontStyle: 'italic',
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
    maxWidth: '520px',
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
    maxHeight: '180px',
    overflowY: 'auto',
  },
  resultItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    cursor: 'pointer',
    '&:hover': {
      background: 'rgba(255,255,255,0.03)',
    },
  },
  avatar: {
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
  selectedList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginTop: '0.75rem',
  },
  selectedChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'var(--accent-glow)',
    border: '1px solid var(--accent-primary)',
    padding: '0.35rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
  },
  chipRemove: {
    background: 'none',
    border: 'none',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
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
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '2rem',
  },
};
