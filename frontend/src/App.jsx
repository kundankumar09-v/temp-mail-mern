import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', backgroundColor: '#0d1117', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <footer style={{ textAlign: 'center', padding: '1.5rem', color: '#8b949e', fontSize: '0.8rem', borderTop: '1px solid #30363d' }}>
          © 2025 KK | Secure Temporary Mail Service
        </footer>
      </div>
    </Router>
  );
}

export default App;
