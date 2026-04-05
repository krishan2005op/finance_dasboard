import { useCallback, useEffect, useState } from 'react';
import { api, canWriteRecords } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
}

const emptyForm = {
  amount: '',
  type: 'expense',
  category: '',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
};

export default function RecordsPage() {
  const { user } = useAuth();
  const write = canWriteRecords(user?.role);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1 });
  const [draft, setDraft] = useState({ type: '', category: '', search: '' });
  const [applied, setApplied] = useState({ type: '', category: '', search: '', page: 1 });
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const params = {
        page: applied.page,
        limit: 15,
      };
      if (applied.type) params.type = applied.type;
      if (applied.category.trim()) params.category = applied.category.trim();
      if (applied.search.trim()) params.search = applied.search.trim();
      const { data } = await api.get('/records', { params });
      setItems(data.data);
      setMeta(data.meta);
    } catch (e) {
      setError(e.message);
    }
  }, [applied]);

  useEffect(() => {
    load();
  }, [load]);

  const applyFilters = (e) => {
    e.preventDefault();
    setApplied({ ...draft, page: 1 });
  };

  const saveRecord = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        amount: Number(form.amount),
        type: form.type,
        category: form.category,
        date: new Date(form.date).toISOString(),
        notes: form.notes,
      };
      if (editingId) {
        await api.patch(`/records/${editingId}`, payload);
      } else {
        await api.post('/records', payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (r) => {
    setEditingId(r._id);
    setForm({
      amount: String(r.amount),
      type: r.type,
      category: r.category,
      date: new Date(r.date).toISOString().slice(0, 10),
      notes: r.notes || '',
    });
  };

  const softDelete = async (id) => {
    if (!window.confirm('Archive this record?')) return;
    setError('');
    try {
      await api.delete(`/records/${id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack" style={{ gap: '1.5rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>Financial records</h1>
        <p className="muted" style={{ margin: 0 }}>
          {write ? 'Full CRUD (admin).' : 'Read-only (analyst).'}
        </p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form className="card row" onSubmit={applyFilters} style={{ alignItems: 'flex-end' }}>
        <div className="field">
          <label className="label">Type</label>
          <select
            className="select"
            value={draft.type}
            onChange={(e) => setDraft((f) => ({ ...f, type: e.target.value }))}
          >
            <option value="">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div className="field">
          <label className="label">Category</label>
          <input
            className="input"
            value={draft.category}
            onChange={(e) => setDraft((f) => ({ ...f, category: e.target.value }))}
            placeholder="Exact match"
          />
        </div>
        <div className="field" style={{ flex: 2 }}>
          <label className="label">Search notes</label>
          <input
            className="input"
            value={draft.search}
            onChange={(e) => setDraft((f) => ({ ...f, search: e.target.value }))}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Apply
        </button>
      </form>

      {write && (
        <form className="card stack" onSubmit={saveRecord}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{editingId ? 'Edit record' : 'New record'}</h2>
          <div className="row">
            <div className="field">
              <label className="label">Amount</label>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              />
            </div>
            <div className="field">
              <label className="label">Type</label>
              <select
                className="select"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="field">
              <label className="label">Category</label>
              <input
                className="input"
                required
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              />
            </div>
            <div className="field">
              <label className="label">Date</label>
              <input
                className="input"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="textarea"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary" type="submit">
              {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      )}

      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Notes</th>
              {write && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r._id}>
                <td>{new Date(r.date).toLocaleDateString()}</td>
                <td>
                  <span className={`badge badge-${r.type}`}>{r.type}</span>
                </td>
                <td>{r.category}</td>
                <td>{formatMoney(r.amount)}</td>
                <td className="muted">{r.notes}</td>
                {write && (
                  <td>
                    <button type="button" className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem' }} onClick={() => startEdit(r)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '0.25rem 0.5rem', marginLeft: 4 }}
                      onClick={() => softDelete(r._id)}
                    >
                      Archive
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="row" style={{ marginTop: '1rem', justifyContent: 'space-between' }}>
          <span className="muted">
            Page {meta.page} of {meta.pages} ({meta.total} total)
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn"
              disabled={meta.page <= 1}
              onClick={() => setApplied((a) => ({ ...a, page: a.page - 1 }))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn"
              disabled={meta.page >= meta.pages}
              onClick={() => setApplied((a) => ({ ...a, page: a.page + 1 }))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
