import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('profile')));
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('profile')));
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('profile');
    localStorage.removeItem('currentInbox');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>KK Temp Mail</Link>
      <div style={styles.navRight}>
        {user ? (
          <button onClick={handleLogout} style={{ ...styles.btn, ...styles.btnAccent }}>
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" style={{ ...styles.btn, ...styles.btnOutline }}>Login</Link>
            <Link to="/signup" style={{ ...styles.btn, ...styles.btnAccent }}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    height: '60px',
    borderBottom: '1px solid #30363d',
    backgroundColor: '#0d1117',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#e6edf3',
    textDecoration: 'none',
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  btn: {
    padding: '0.4rem 1.1rem',
    borderRadius: '6px',
    border: 'none',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    transition: 'background 0.15s ease',
  },
  btnAccent: {
    backgroundColor: '#2ea043',
    color: '#fff',
  },
  btnOutline: {
    backgroundColor: 'transparent',
    color: '#e6edf3',
  },
};

export default Navbar;
