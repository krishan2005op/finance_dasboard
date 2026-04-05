import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { canManageUsers, canReadRecords } from '../api/client.js';

export default function Layout() {
  const { user, logout } = useAuth();

  const linkStyle = ({ isActive }) => ({
    color: isActive ? 'var(--text)' : 'var(--muted)',
    textDecoration: 'none',
    fontWeight: isActive ? 600 : 500,
    padding: '0.35rem 0.65rem',
    borderRadius: 8,
    background: isActive ? 'var(--surface2)' : 'transparent',
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'rgba(12,15,20,0.85)',
          backdropFilter: 'blur(8px)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            padding: '0.85rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <strong style={{ letterSpacing: '-0.02em' }}>Zorvyn</strong>
            <nav style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              <NavLink to="/" end style={linkStyle}>
                Dashboard
              </NavLink>
              {canReadRecords(user?.role) && (
                <NavLink to="/records" style={linkStyle}>
                  Records
                </NavLink>
              )}
              {canManageUsers(user?.role) && (
                <NavLink to="/users" style={linkStyle}>
                  Users
                </NavLink>
              )}
            </nav>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="muted" style={{ fontSize: '0.85rem' }}>
              {user?.name}
              <span className="badge badge-role" style={{ marginLeft: 8 }}>
                {user?.role}
              </span>
            </span>
            <button type="button" className="btn btn-ghost" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main style={{ flex: 1, maxWidth: 1100, margin: '0 auto', width: '100%', padding: '1.5rem 1.25rem 2.5rem' }}>
        <Outlet />
      </main>
    </div>
  );
}
