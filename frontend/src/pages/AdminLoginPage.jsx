import { DiamondMinus } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { StatusAlert } from '../components/StatusAlert';
import { adminLogin } from '../services/api';

function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectedMessage = location.state?.message || '';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(redirectedMessage);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    try {
      await adminLogin({ username: username.trim(), password });
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="surface-card form-card-narrow">
        <h1 className="heading-with-icon" style={{ marginBottom: '8px' }}>
          <DiamondMinus size={24} style={{ color: 'var(--primary)' }} />
          <span>Admin Login</span>
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '20px' }}>
          Sign in with your administrator account to view registered teams.
        </p>

        <StatusAlert type="error" message={error} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="adminUsername">Username or Email</label>
            <input
              id="adminUsername"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              autoComplete="username"
              disabled={submitting}
            />
          </div>

          <div className="field-group">
            <label htmlFor="adminPassword">Password</label>
            <input
              id="adminPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '6px' }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLoginPage;
