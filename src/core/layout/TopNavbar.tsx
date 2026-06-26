import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useBootstrapDropdowns } from '../hooks/useBootstrapDropdowns';
import type { ModuleDefinition } from '../config/modules';

interface TopNavbarProps {
  module?: ModuleDefinition;
}

export default function TopNavbar({ module }: TopNavbarProps) {
  const { user, logout } = useAuth();
  useBootstrapDropdowns();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark ls-top-navbar sticky-top">
      <div className="container-fluid px-3">
        <NavLink to="/home" className="navbar-brand d-flex align-items-center gap-2">
          <span className="ls-brand-icon">
            <i className="bi bi-heart-pulse-fill" />
          </span>
          <div className="d-flex flex-column lh-1">
            <span className="ls-brand-title">LifeScience UI</span>
            {module && <small className="ls-brand-subtitle">{module.shortName}</small>}
          </div>
        </NavLink>

        <div className="d-flex align-items-center gap-3 ms-auto">
          <NavLink to="/home" className="btn btn-sm btn-outline-light ls-nav-btn">
            <i className="bi bi-grid-3x3-gap-fill me-1" />
            Modules
          </NavLink>

          <div className="dropdown">
            <button
              className="btn btn-sm btn-light dropdown-toggle ls-user-btn"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <i className="bi bi-person-circle me-1" />
              {user?.displayName ?? 'User'}
            </button>
            <ul className="dropdown-menu dropdown-menu-end shadow">
              <li>
                <span className="dropdown-item-text text-muted small">
                  Signed in as <strong>{user?.username}</strong>
                </span>
              </li>
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li>
                <button type="button" className="dropdown-item text-danger" onClick={logout}>
                  <i className="bi bi-box-arrow-right me-2" />
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}
