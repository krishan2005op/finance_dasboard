import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'viewer',
  });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setPending(true);
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setPending(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '3rem auto' }}>
      <div className="card stack">
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Create account</h1>
        <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
          Self-registration cannot create admin users.
        </p>
        {error && <div className="error-banner">{error}</div>}
        <form className="stack" onSubmit={submit}>
          <div>
            <label className="label" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password (min 8 chars)
            </label>
            <input
              id="password"
              className="input"
              type="password"
              minLength={8}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="role">
              Role
            </label>
            <select
              id="role"
              className="select"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              <option value="viewer">Viewer (dashboard only)</option>
              <option value="analyst">Analyst (dashboard + records)</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? 'Creating…' : 'Register'}
          </button>
        </form>
        <p className="muted" style={{ margin: 0, fontSize: '0.85rem' }}>
          <Link to="/login">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
