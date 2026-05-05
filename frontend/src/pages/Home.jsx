import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createInbox, getMails, deleteInbox } from '../api';

const Home = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('profile')));
  const [inbox, setInbox] = useState(JSON.parse(localStorage.getItem('currentInbox')));
  const [emails, setEmails] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const fetchEmails = useCallback(async (id) => {
    if (!id) return;
    setRefreshing(true);
    try {
      const { data } = await getMails(id);
      if (data.success) {
        setEmails(data.emails || []);
        if (data.displayTime === '0:00') {
          setInbox(null);
          localStorage.removeItem('currentInbox');
        }
      }
    } catch (err) {
      console.error('Failed to fetch emails:', err);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (inbox?.inboxId) {
      fetchEmails(inbox.inboxId);
    }
  }, [inbox, fetchEmails]);

  const handleGenerate = async () => {
    setErrorMsg('');
    const currentUser = JSON.parse(localStorage.getItem('profile'));
    if (!currentUser?.userId) {
      // Stale or missing session — clear it and go to login
      localStorage.removeItem('profile');
      navigate('/login');
      return;
    }
    setGenerating(true);
    try {
      const { data } = await createInbox({ userId: currentUser.userId });
      if (data.success) {
        setInbox(data);
        localStorage.setItem('currentInbox', JSON.stringify(data));
        setEmails([]);
        setSelectedEmail(null);
      } else {
        setErrorMsg(data.message || 'Failed to create inbox');
      }
    } catch (err) {
      console.error('Failed to create inbox:', err);
      setErrorMsg(err.response?.data?.message || 'Could not connect to server. Is the backend running?');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    if (!inbox || !user?.userId) return;
    if (!window.confirm('Delete this temporary inbox?')) return;
    setDeleting(true);
    try {
      await deleteInbox({ userId: user.userId });
      setInbox(null);
      localStorage.removeItem('currentInbox');
      setEmails([]);
      setSelectedEmail(null);
    } catch (err) {
      console.error('Failed to delete inbox:', err);
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = () => {
    if (!inbox?.email) return;
    navigator.clipboard.writeText(inbox.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Landing page for logged-out users
  if (!user) {
    return (
      <div style={s.hero}>
        <h1 style={s.heroTitle}>Protect Your Inbox with KK</h1>
        <p style={s.heroSub}>Generate temporary email addresses instantly and stay safe from spam.</p>
        <button onClick={() => navigate('/signup')} style={{ ...s.btn, ...s.btnAccent, padding: '0.75rem 2rem', fontSize: '1rem' }}>
          Get Started
        </button>
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* Email Card */}
      <div style={s.card}>
        <p style={s.cardLabel}>Your Temporary Email Address</p>
        <div style={s.emailRow}>
          <input
            readOnly
            value={inbox?.email || 'Click Generate'}
            style={s.emailInput}
          />
          <button onClick={handleCopy} disabled={!inbox?.email} style={s.copyBtn} title="Copy to clipboard">
            {copied ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            )}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && <div style={{ color: '#f85149', padding: '0.5rem', marginBottom: '1rem', backgroundColor: 'rgba(218, 54, 51, 0.1)', border: '1px solid rgba(218, 54, 51, 0.4)', borderRadius: '6px', fontSize: '0.85rem' }}>{errorMsg}</div>}

      {/* Action Buttons */}
      <div style={s.actions}>
        <button onClick={handleGenerate} disabled={generating} style={{ ...s.btn, ...s.btnAccent }}>
          {generating ? 'Generating...' : '+ Generate'}
        </button>
        <button onClick={() => fetchEmails(inbox?.inboxId)} disabled={!inbox || refreshing} style={{ ...s.btn, ...s.btnOutline }}>
          {refreshing ? 'Refreshing...' : '↻ Refresh'}
        </button>
        <button onClick={handleDelete} disabled={!inbox || deleting} style={{ ...s.btn, ...s.btnDanger }}>
          {deleting ? 'Deleting...' : '✕ Delete'}
        </button>
      </div>

      {/* Email Table */}
      <div style={s.tableWrap}>
        <div style={s.tableHeader}>
          <span style={{ flex: 2 }}>Sender</span>
          <span style={{ flex: 3 }}>Subject</span>
          <span style={{ flex: 1, textAlign: 'center' }}>View</span>
        </div>
        {emails.length === 0 ? (
          <div style={s.emptyRow}>No emails</div>
        ) : (
          emails.map((email) => (
            <div key={email.id} style={s.tableRow}>
              <span style={{ flex: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#8b949e', fontSize: '0.875rem' }}>
                {email.from}
              </span>
              <span style={{ flex: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.875rem' }}>
                {email.subject}
              </span>
              <span style={{ flex: 1, textAlign: 'center' }}>
                <button onClick={() => setSelectedEmail(email)} style={s.viewBtn}>View</button>
              </span>
            </div>
          ))
        )}
      </div>

      {/* Email Modal */}
      {selectedEmail && (
        <div style={s.overlay} onClick={() => setSelectedEmail(null)}>
          <div style={s.modal} onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHeader}>
              <div>
                <h3 style={s.modalSubject}>{selectedEmail.subject}</h3>
                <p style={s.modalFrom}>From: {selectedEmail.from}</p>
              </div>
              <button onClick={() => setSelectedEmail(null)} style={s.closeBtn}>✕</button>
            </div>
            <div style={s.modalBody}>{selectedEmail.body}</div>
          </div>
        </div>
      )}
    </div>
  );
};

const s = {
  hero: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 'calc(100vh - 120px)',
    textAlign: 'center',
    padding: '2rem',
  },
  heroTitle: {
    fontSize: 'clamp(1.8rem, 5vw, 2.8rem)',
    fontWeight: 700,
    color: '#e6edf3',
    marginBottom: '1rem',
    maxWidth: '600px',
  },
  heroSub: {
    color: '#8b949e',
    fontSize: '1rem',
    marginBottom: '2rem',
    maxWidth: '480px',
  },
  page: {
    maxWidth: '680px',
    margin: '0 auto',
    padding: '2.5rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '10px',
    padding: '1.5rem',
  },
  cardLabel: {
    color: '#8b949e',
    fontSize: '0.875rem',
    marginBottom: '1rem',
    textAlign: 'center',
  },
  emailRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  emailInput: {
    flex: 1,
    backgroundColor: '#1c2128',
    border: '1px solid #30363d',
    borderRadius: '6px',
    color: '#8b949e',
    padding: '0.6rem 0.9rem',
    fontSize: '0.9rem',
    fontFamily: 'Inter, sans-serif',
    outline: 'none',
    cursor: 'default',
  },
  copyBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: '#2ea043',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'background 0.15s',
  },
  actions: {
    display: 'flex',
    gap: '0.75rem',
  },
  btn: {
    padding: '0.5rem 1.25rem',
    borderRadius: '20px',
    border: 'none',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
    transition: 'background 0.15s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
  },
  btnAccent: {
    backgroundColor: '#2ea043',
    color: '#fff',
  },
  btnOutline: {
    backgroundColor: '#21262d',
    color: '#e6edf3',
    border: '1px solid #30363d',
  },
  btnDanger: {
    backgroundColor: '#21262d',
    color: '#e6edf3',
    border: '1px solid #30363d',
  },
  tableWrap: {
    backgroundColor: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '10px',
    overflow: 'hidden',
  },
  tableHeader: {
    display: 'flex',
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid #30363d',
    color: '#8b949e',
    fontSize: '0.875rem',
    fontWeight: 500,
  },
  tableRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.85rem 1.25rem',
    borderBottom: '1px solid #21262d',
    transition: 'background 0.1s',
    cursor: 'default',
  },
  emptyRow: {
    textAlign: 'center',
    padding: '3rem 1rem',
    color: '#8b949e',
    fontSize: '0.875rem',
  },
  viewBtn: {
    backgroundColor: '#21262d',
    border: '1px solid #30363d',
    color: '#e6edf3',
    padding: '0.25rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 200,
    padding: '1rem',
  },
  modal: {
    backgroundColor: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '10px',
    width: '100%',
    maxWidth: '560px',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #30363d',
  },
  modalSubject: {
    fontWeight: 600,
    fontSize: '1rem',
    color: '#e6edf3',
    marginBottom: '0.25rem',
  },
  modalFrom: {
    color: '#8b949e',
    fontSize: '0.8rem',
  },
  closeBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#8b949e',
    fontSize: '1.1rem',
    cursor: 'pointer',
    padding: '0.25rem',
    lineHeight: 1,
  },
  modalBody: {
    padding: '1.5rem',
    color: '#c9d1d9',
    fontSize: '0.9rem',
    lineHeight: 1.7,
    overflowY: 'auto',
    whiteSpace: 'pre-wrap',
  },
};

export default Home;
