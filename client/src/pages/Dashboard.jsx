import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError('');
      setLoading(true);
      try {
        const { data: res } = await api.get('/dashboard/summary');
        if (!cancelled) setData(res.data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="muted">Loading dashboard…</p>;
  }
  if (error) {
    return <div className="error-banner">{error}</div>;
  }

  const chartData = (data?.monthlyTrend || []).map((r) => ({
    label: `${String(r.month).padStart(2, '0')}/${r.year}`,
    income: r.income,
    expense: r.expense,
  }));

  return (
    <div className="stack" style={{ gap: '1.5rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>Dashboard</h1>
        <p className="muted" style={{ margin: 0 }}>
          Summary for your access level
          {user?.role === 'viewer' && ' — viewers see aggregates only (no detailed record list).'}
        </p>
      </div>

      <div className="grid grid-stats" style={{ display: 'grid', gap: '1rem' }}>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.8rem' }}>
            Total income
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--income)' }}>
            {formatMoney(data.totalIncome)}
          </div>
        </div>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.8rem' }}>
            Total expenses
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--expense)' }}>
            {formatMoney(data.totalExpenses)}
          </div>
        </div>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.8rem' }}>
            Net balance
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{formatMoney(data.netBalance)}</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>Monthly trend</h2>
        {chartData.length === 0 ? (
          <p className="muted">No data in range.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" />
              <XAxis dataKey="label" stroke="#8b9cb3" tick={{ fill: '#8b9cb3', fontSize: 12 }} />
              <YAxis stroke="#8b9cb3" tick={{ fill: '#8b9cb3', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#141a22', border: '1px solid var(--border)' }}
                formatter={(v) => formatMoney(v)}
              />
              <Legend />
              <Bar dataKey="income" name="Income" fill="#34d399" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="#f87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>Category totals</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Category</th>
                <th>Income</th>
                <th>Expense</th>
                <th>Net</th>
              </tr>
            </thead>
            <tbody>
              {(data.categoryTotals || []).map((c) => (
                <tr key={c.category}>
                  <td>{c.category}</td>
                  <td style={{ color: 'var(--income)' }}>{formatMoney(c.income)}</td>
                  <td style={{ color: 'var(--expense)' }}>{formatMoney(c.expense)}</td>
                  <td>{formatMoney(c.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>Recent activity</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {(data.recentActivity || []).map((r) => (
                <tr key={r._id}>
                  <td>{new Date(r.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${r.type}`}>{r.type}</span>
                  </td>
                  <td>{r.category}</td>
                  <td>{formatMoney(r.amount)}</td>
                  <td className="muted">{r.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
