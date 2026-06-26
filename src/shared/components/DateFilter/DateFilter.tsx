import { Col, Form, Row } from 'react-bootstrap';

interface DateFilterProps {
  fromDate: string;
  toDate: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  label?: string;
}

export default function DateFilter({
  fromDate,
  toDate,
  onFromChange,
  onToChange,
  label = 'Date Range',
}: DateFilterProps) {
  return (
    <div className="ls-date-filter">
      <Form.Label className="small text-muted mb-1">{label}</Form.Label>
      <Row className="g-2">
        <Col xs={6}>
          <Form.Control
            type="date"
            value={fromDate}
            onChange={(e) => onFromChange(e.target.value)}
            aria-label="From date"
          />
        </Col>
        <Col xs={6}>
          <Form.Control
            type="date"
            value={toDate}
            onChange={(e) => onToChange(e.target.value)}
            aria-label="To date"
          />
        </Col>
      </Row>
    </div>
  );
}
