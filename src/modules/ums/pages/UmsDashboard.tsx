import { Badge, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import UmsPageHeader from '../components/UmsPageHeader';
import { getUmsQuickLinks } from '../config/umsPages';

export default function UmsDashboard() {
  const stats = [
    { label: 'Organization Masters', value: '5', icon: 'bi-buildings', color: '#0d6efd' },
    { label: 'Employees', value: '—', icon: 'bi-people', color: '#6610f2' },
    { label: 'Security Roles', value: '—', icon: 'bi-shield-lock', color: '#fd7e14' },
    { label: 'User Accounts', value: '—', icon: 'bi-person-badge', color: '#198754' },
  ];

  const quickLinks = getUmsQuickLinks();

  return (
    <div>
      <UmsPageHeader
        title="UMS Dashboard"
        description="User management overview — organization, employees, and security."
        icon="bi-speedometer2"
      />

      <Row className="g-3 mb-4">
        {stats.map((stat) => (
          <Col key={stat.label} xs={12} sm={6} xl={3}>
            <Card className="ls-stat-card border-0 shadow-sm h-100">
              <Card.Body className="d-flex align-items-center gap-3">
                <div
                  className="ls-stat-icon"
                  style={{ backgroundColor: `${stat.color}15`, color: stat.color }}
                >
                  <i className={`bi ${stat.icon}`} />
                </div>
                <div>
                  <div className="text-muted small">{stat.label}</div>
                  <div className="h4 mb-0 fw-bold">{stat.value}</div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="g-3">
        <Col lg={7}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <h2 className="h6 fw-semibold mb-3">Quick Access</h2>
              <div className="ums-quick-links">
                {quickLinks.map((link) => (
                  <Link key={link.path} to={link.path} className="ums-quick-link">
                    <i className={`bi ${link.icon}`} />
                    <span>{link.label}</span>
                    <i className="bi bi-chevron-right ms-auto" />
                  </Link>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <h2 className="h6 fw-semibold mb-3">Getting Started</h2>
              <ol className="ums-getting-started mb-0">
                <li>Set up <strong>Organization Masters</strong> — business units, departments, designations.</li>
                <li>Create <strong>User Accounts</strong> under User Access Matrix.</li>
                <li>Add <strong>Employees</strong> and assign organization + roles in separate tabs.</li>
                <li>Configure <strong>Security</strong> — modules, features, roles, and mappings.</li>
              </ol>
              <div className="mt-3">
                <Badge bg="light" text="dark" className="me-1">
                  publicId only
                </Badge>
                <Badge bg="light" text="dark">
                  soft delete
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
