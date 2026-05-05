import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../api';

const Signup = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await signup(formData);
      // If backend returns userId, log user in directly; otherwise redirect to login
      if (data.userId) {
        localStorage.setItem('profile', JSON.stringify(data));
        navigate('/');
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h2 style={s.title}>Create Account</h2>
        {error && <div style={s.error}>{error}</div>}
        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Username</label>
            <input
              type="text"
              required
              placeholder="johndoe"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              style={s.input}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={s.input}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              style={s.input}
            />
          </div>
          <button type="submit" disabled={loading} style={{ ...s.btn, ...s.btnAccent }}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

const s = {
  page: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 'calc(100vh - 120px)',
    padding: '2rem',
  },
  card: {
    backgroundColor: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '10px',
    padding: '2rem',
    width: '100%',
    maxWidth: '400px',
  },
  title: {
    fontSize: '1.4rem',
    fontWeight: 700,
    color: '#e6edf3',
    marginBottom: '1.5rem',
    textAlign: 'center',
  },
  error: {
    backgroundColor: 'rgba(218, 54, 51, 0.1)',
    border: '1px solid rgba(218, 54, 51, 0.4)',
    color: '#f85149',
    padding: '0.6rem 0.9rem',
    borderRadius: '6px',
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  label: {
    fontSize: '0.85rem',
    color: '#8b949e',
    fontWeight: 500,
  },
  input: {
    backgroundColor: '#1c2128',
    border: '1px solid #30363d',
    borderRadius: '6px',
    color: '#e6edf3',
    padding: '0.65rem 0.9rem',
    fontSize: '0.9rem',
    fontFamily: 'Inter, sans-serif',
    outline: 'none',
    width: '100%',
    transition: 'border-color 0.15s',
  },
  btn: {
    width: '100%',
    padding: '0.65rem',
    borderRadius: '6px',
    border: 'none',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
    marginTop: '0.5rem',
  },
  btnAccent: {
    backgroundColor: '#2ea043',
    color: '#fff',
  },
  footer: {
    textAlign: 'center',
    color: '#8b949e',
    fontSize: '0.85rem',
    marginTop: '1.25rem',
  },
  link: {
    color: '#2ea043',
    textDecoration: 'none',
    fontWeight: 500,
  },
};

export default Signup;
