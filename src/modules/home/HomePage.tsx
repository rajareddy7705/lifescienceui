import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import TopNavbar from '../../core/layout/TopNavbar';
import { FUTURE_MODULES, MODULES } from '../../core/config/modules';

export default function HomePage() {
  const activeModules = Object.values(MODULES);

  return (
    <div className="ls-app-shell">
      <TopNavbar />
      <main className="ls-home-content">
        <div className="container py-4">
          <div className="mb-4">
            <h1 className="h3 fw-bold">Application Modules</h1>
            <p className="text-muted mb-0">
              Select a module to continue. UMS and LIMS are available; DMS and QMS are planned.
            </p>
          </div>

          <Row className="g-4 mb-4">
            {activeModules.map((module) => (
              <Col key={module.id} xs={12} sm={6} lg={4} xl={3}>
                <Link to={module.basePath} className="text-decoration-none">
                  <Card className="ls-module-card h-100 border-0 shadow-sm">
                    <Card.Body className="text-center p-4">
                      <div
                        className="ls-module-icon mx-auto mb-3"
                        style={{ backgroundColor: `${module.color}15`, color: module.color }}
                      >
                        <i className={`bi ${module.icon}`} />
                      </div>
                      <h2 className="h5 fw-bold">{module.shortName}</h2>
                      <p className="text-muted small mb-0">{module.description}</p>
                    </Card.Body>
                  </Card>
                </Link>
              </Col>
            ))}
          </Row>

          <div>
            <h2 className="h6 text-uppercase text-muted mb-3">Coming Soon</h2>
            <Row className="g-3">
              {FUTURE_MODULES.map((module) => (
                <Col key={module.id} xs={12} sm={6} lg={4} xl={3}>
                  <Card className="ls-module-card ls-module-card--disabled h-100 border-0">
                    <Card.Body className="text-center p-4">
                      <div className="ls-module-icon ls-module-icon--muted mx-auto mb-3">
                        <i className={`bi ${module.icon}`} />
                      </div>
                      <h3 className="h6 fw-semibold mb-1">{module.shortName}</h3>
                      <small className="text-muted">{module.name}</small>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        </div>
      </main>
    </div>
  );
}
