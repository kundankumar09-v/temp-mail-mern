import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, LogOut, User, Menu, X } from 'lucide-react';

const Layout = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('profile')));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('profile')));
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('profile');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="min-h-screen gradient-bg flex flex-col">
      <nav className="glass-morphism m-4 p-4 flex justify-between items-center sticky top-4 z-50">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold font-outfit text-white decoration-none">
          <div className="bg-primary p-2 rounded-lg">
            <Mail size={24} />
          </div>
          <span>Temp<span className="text-primary">Mail</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          {user ? (
            <>
              <div className="flex items-center gap-2 text-text-muted">
                <User size={18} />
                <span>{user.name || user.email}</span>
              </div>
              <button onClick={handleLogout} className="btn-secondary py-2 px-4">
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-text-main font-medium hover:text-primary transition-colors decoration-none">Login</Link>
              <Link to="/signup" className="btn-primary py-2 px-6 decoration-none">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden glass-morphism mx-4 mb-4 p-4 flex flex-col gap-4 animate-fadeIn">
          {user ? (
            <>
              <div className="flex items-center gap-2 text-text-muted p-2">
                <User size={18} />
                <span>{user.name || user.email}</span>
              </div>
              <button onClick={handleLogout} className="btn-secondary w-full justify-center">
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-center p-2 decoration-none text-white">Login</Link>
              <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="btn-primary justify-center decoration-none">Get Started</Link>
            </>
          )}
        </div>
      )}

      <main className="flex-grow container mx-auto px-4 pb-12">
        {children}
      </main>

      <footer className="p-8 text-center text-text-muted border-t border-glass-border">
        <p>&copy; {new Date().getFullYear()} TempMail MERN. All rights reserved.</p>
      </footer>

      <style jsx>{`
        .container {
          max-width: 1200px;
        }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .flex-grow { flex-grow: 1; }
        .items-center { align-items: center; }
        .justify-between { justify-content: space-between; }
        .justify-center { justify-content: center; }
        .gap-2 { gap: 0.5rem; }
        .gap-4 { gap: 1rem; }
        .gap-6 { gap: 1.5rem; }
        .m-4 { margin: 1rem; }
        .mx-4 { margin-left: 1rem; margin-right: 1rem; }
        .mb-4 { margin-bottom: 1rem; }
        .p-4 { padding: 1rem; }
        .p-2 { padding: 0.5rem; }
        .p-8 { padding: 2rem; }
        .px-4 { padding-left: 1rem; padding-right: 1rem; }
        .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
        .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
        .pb-12 { padding-bottom: 3rem; }
        .text-2xl { font-size: 1.5rem; }
        .font-bold { font-weight: 700; }
        .text-white { color: white; }
        .text-primary { color: var(--primary); }
        .text-text-muted { color: var(--text-muted); }
        .hidden { display: none; }
        @media (min-width: 768px) {
          .md\:flex { display: flex; }
          .md\:hidden { display: none; }
        }
        .w-full { width: 100%; }
        .sticky { position: sticky; }
        .top-4 { top: 1rem; }
        .z-50 { z-index: 50; }
        .decoration-none { text-decoration: none; }
        .border-t { border-top: 1px solid; }
        .border-glass-border { border-color: var(--glass-border); }
      `}</style>
    </div>
  );
};

export default Layout;
