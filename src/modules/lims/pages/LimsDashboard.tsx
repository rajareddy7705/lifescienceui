import { Badge, Card, Col, Row } from 'react-bootstrap';

export default function LimsDashboard() {
  const stats = [
    { label: 'Samples Today', value: 24, icon: 'bi-droplet-half', color: '#198754' },
    { label: 'Tests In Progress', value: 11, icon: 'bi-clipboard2-check-fill', color: '#0dcaf0' },
    { label: 'Instruments Online', value: 6, icon: 'bi-cpu-fill', color: '#ffc107' },
    { label: 'Reports Pending', value: 4, icon: 'bi-file-earmark-bar-graph-fill', color: '#6f42c1' },
  ];

  return (
    <div>
      <div className="ls-page-header">
        <div>
          <h1 className="h4 fw-bold mb-1">LIMS Dashboard</h1>
          <p className="text-muted mb-0">Laboratory operations overview and sample tracking.</p>
        </div>
      </div>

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

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <h2 className="h6 fw-semibold mb-3">Lab Alerts</h2>
          <ul className="list-unstyled mb-0">
            <li className="d-flex justify-content-between py-2 border-bottom">
              <span>Instrument HPLC-01 calibration due</span>
              <Badge bg="warning" text="dark">Due soon</Badge>
            </li>
            <li className="d-flex justify-content-between py-2 border-bottom">
              <span>Sample SMP-2026-002 awaiting assignment</span>
              <Badge bg="info">Pending</Badge>
            </li>
            <li className="d-flex justify-content-between py-2">
              <span>Batch report BR-104 ready for review</span>
              <Badge bg="success">Ready</Badge>
            </li>
          </ul>
        </Card.Body>
      </Card>
    </div>
  );
}
