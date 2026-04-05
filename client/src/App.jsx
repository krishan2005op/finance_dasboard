import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { canManageUsers, canReadRecords } from './api/client.js';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RecordsPage from './pages/RecordsPage.jsx';
import UsersPage from './pages/UsersPage.jsx';

function Protected({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }} className="muted">
        Loading…
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RecordsGate() {
  const { user } = useAuth();
  if (!canReadRecords(user?.role)) {
    return <Navigate to="/" replace />;
  }
  return <RecordsPage />;
}

function UsersGate() {
  const { user } = useAuth();
  if (!canManageUsers(user?.role)) {
    return <Navigate to="/" replace />;
  }
  return <UsersPage />;
}

export default function App() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated && !loading ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated && !loading ? <Navigate to="/" replace /> : <Register />}
      />
      <Route
        path="/"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="records" element={<RecordsGate />} />
        <Route path="users" element={<UsersGate />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
