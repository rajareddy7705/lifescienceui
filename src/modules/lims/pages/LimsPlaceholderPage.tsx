import { Card } from 'react-bootstrap';

export default function LimsPlaceholderPage({ title }: { title: string }) {
  return (
    <div>
      <div className="ls-page-header">
        <h1 className="h4 fw-bold mb-1">{title}</h1>
      </div>
      <Card className="border-0 shadow-sm">
        <Card.Body className="text-muted">
          {title} module screen — ready for implementation.
        </Card.Body>
      </Card>
    </div>
  );
}
