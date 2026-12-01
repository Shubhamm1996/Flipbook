import { useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { getToken } from './api';
import Library from './pages/Library.jsx';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';
import Reader from './pages/Reader.jsx';
import TemporaryReader from './pages/TemporaryReader.jsx';

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem('arai_flipbook_token');
    setLoggedIn(false);
    navigate('/');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="ARAI Digital Library home">
          <span className="brand-mark">A</span>
          <span>ARAI <b>FLIPBOOK</b><small>Digital Library</small></span>
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/">Explore</Link>
          {loggedIn ? (
            <>
              <Link to="/admin">Dashboard</Link>
              <button className="nav-button" onClick={logout}>Sign out</button>
            </>
          ) : (
            <Link className="admin-link" to="/admin/login">Administrator</Link>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Library />} />
          <Route path="/books" element={<Library showAll />} />
          <Route path="/admin/login" element={<Login onLogin={() => setLoggedIn(true)} />} />
          <Route path="/admin" element={<Protected><Admin /></Protected>} />
          <Route path="/read/:id" element={<Reader />} />
          <Route path="/read-temporary" element={<TemporaryReader />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>ARAI Digital Library <span>·</span> A place for ideas to travel</footer>
    </div>
  );
}
