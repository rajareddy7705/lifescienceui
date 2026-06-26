import { useState } from 'react';
import { Button, Dropdown, Form } from 'react-bootstrap';

export interface ColumnChooserOption {
  field: string;
  header: string;
}

interface ColumnChooserProps {
  columns: ColumnChooserOption[];
  visibleFields: string[];
  onChange: (fields: string[]) => void;
}

export default function ColumnChooser({
  columns,
  visibleFields,
  onChange,
}: ColumnChooserProps) {
  const [show, setShow] = useState(false);

  const toggleField = (field: string) => {
    if (visibleFields.includes(field)) {
      onChange(visibleFields.filter((f) => f !== field));
      return;
    }
    onChange([...visibleFields, field]);
  };

  const selectAll = () => onChange(columns.map((c) => c.field));
  const clearAll = () => onChange([]);

  return (
    <Dropdown show={show} onToggle={(next) => setShow(next)} autoClose="outside">
      <Dropdown.Toggle variant="outline-secondary" id="column-chooser-dropdown">
        <i className="bi bi-layout-three-columns me-1" />
        Columns
        {visibleFields.length > 0 && (
          <span className="badge bg-primary ms-1">{visibleFields.length}</span>
        )}
      </Dropdown.Toggle>
      <Dropdown.Menu className="ls-column-chooser-menu p-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="fw-semibold small">Choose columns</span>
          <div className="d-flex gap-1">
            <Button variant="link" size="sm" className="p-0" onClick={selectAll}>
              All
            </Button>
            <Button variant="link" size="sm" className="p-0 text-muted" onClick={clearAll}>
              None
            </Button>
          </div>
        </div>
        {columns.map((col) => (
          <Form.Check
            key={col.field}
            type="checkbox"
            id={`col-${col.field}`}
            label={col.header}
            checked={visibleFields.includes(col.field)}
            onChange={() => toggleField(col.field)}
            className="mb-1"
          />
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
}
