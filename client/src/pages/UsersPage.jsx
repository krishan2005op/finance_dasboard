import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const emptyUser = {
  name: '',
  email: '',
  password: '',
  role: 'viewer',
  isActive: true,
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState('');
  const [searchApplied, setSearchApplied] = useState('');
  const [form, setForm] = useState(emptyUser);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/users', {
        params: { page, limit: 15, search: searchApplied.trim() || undefined },
      });
      setUsers(data.data);
      setMeta(data.meta);
    } catch (e) {
      setError(e.message);
    }
  }, [page, searchApplied]);

  useEffect(() => {
    load();
  }, [load]);

  const submitSearch = (e) => {
    e.preventDefault();
    setSearchApplied(searchDraft);
    setPage(1);
  };

  const createUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/users', {
        ...form,
        password: form.password,
      });
      setForm(emptyUser);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleActive = async (u) => {
    setError('');
    try {
      await api.patch(`/users/${u._id}`, { isActive: !u.isActive });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const changeRole = async (u, role) => {
    setError('');
    try {
      await api.patch(`/users/${u._id}`, { role });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Delete user ${u.email}?`)) return;
    setError('');
    try {
      await api.delete(`/users/${u._id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack" style={{ gap: '1.5rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>Users</h1>
        <p className="muted" style={{ margin: 0 }}>
          Admin-only user and role management.
        </p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form className="card stack" onSubmit={createUser}>
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Create user</h2>
        <div className="row">
          <div className="field">
            <label className="label">Name</label>
            <input
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              minLength={8}
              required
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="label">Role</label>
            <select
              className="select"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              <option value="viewer">viewer</option>
              <option value="analyst">analyst</option>
              <option value="admin">admin</option>
            </select>
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
          Active
        </label>
        <button type="submit" className="btn btn-primary">
          Create user
        </button>
      </form>

      <form className="card row" onSubmit={submitSearch}>
        <div className="field" style={{ flex: 2 }}>
          <label className="label">Search name or email</label>
          <input className="input" value={searchDraft} onChange={(e) => setSearchDraft(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    className="select"
                    style={{ maxWidth: 140 }}
                    value={u.role}
                    onChange={(e) => changeRole(u, e.target.value)}
                  >
                    <option value="viewer">viewer</option>
                    <option value="analyst">analyst</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>
                  {u.isActive ? (
                    <span className="badge badge-income">active</span>
                  ) : (
                    <span className="badge badge-expense">inactive</span>
                  )}
                </td>
                <td>
                  <button type="button" className="btn" onClick={() => toggleActive(u)}>
                    Toggle active
                  </button>
                  <button type="button" className="btn btn-danger" style={{ marginLeft: 4 }} onClick={() => removeUser(u)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="row" style={{ marginTop: '1rem', justifyContent: 'space-between' }}>
          <span className="muted">
            Page {meta.page} of {meta.pages}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <button type="button" className="btn" disabled={page >= meta.pages} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
