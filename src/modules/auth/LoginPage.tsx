import { useState, type FormEvent } from 'react';
import { Alert, Button, Card, Form, InputGroup, Spinner } from 'react-bootstrap';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/home';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    try {
      await login({ username, password });
    } catch {
      setError('Invalid username or password. Use admin / admin.');
    }
  };

  return (
    <div className="ls-login-page">
      <div className="ls-login-overlay" />
      <Card className="ls-login-card shadow-lg border-0">
        <Card.Body className="p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="ls-login-logo mx-auto mb-3">
              <i className="bi bi-heart-pulse-fill" />
            </div>
            <h1 className="h3 fw-bold mb-1">LifeScience UI</h1>
            <p className="text-muted mb-0">Modular Life Sciences Platform</p>
          </div>

          {error && (
            <Alert variant="danger" className="py-2">
              {error}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="username">
              <Form.Label>Username</Form.Label>
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-person-fill" />
                </InputGroup.Text>
                <Form.Control
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-4" controlId="password">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-lock-fill" />
                </InputGroup.Text>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
              </InputGroup>
            </Form.Group>

            <Button
              type="submit"
              variant="primary"
              className="w-100 py-2 ls-login-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Signing in...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2" />
                  Sign In
                </>
              )}
            </Button>
          </Form>

          <div className="text-center mt-4">
            <small className="text-muted">
              Demo credentials: <code>admin</code> / <code>admin</code>
            </small>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
