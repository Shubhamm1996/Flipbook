import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const result = await api.login(username, password);
      localStorage.setItem('arai_flipbook_token', result.token);
      onLogin(); navigate('/admin');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <section className="login-wrap">
    <form className="login-card" onSubmit={submit}>
      <div className="login-icon">A</div>
      <p className="eyebrow">SECURE ADMINISTRATION</p>
      <h1>Welcome back</h1>
      <p className="muted">Sign in to manage the ARAI digital collection.</p>
      {error && <div className="alert error">{error}</div>}
      <label>Username<input value={username} onChange={e => setUsername(e.target.value)} required autoComplete="username" /></label>
      <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" /></label>
      <button className="primary full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in to dashboard'}</button>
    </form>
  </section>;
}
