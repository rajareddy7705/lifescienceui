import { useEffect, useState } from 'react';
import { Badge, Button, Form, Offcanvas } from 'react-bootstrap';
import type { FormFieldDefinition } from '../utils/formFieldUtils';

interface DynamicEntityFormDrawerProps {
  show: boolean;
  title: string;
  staticFields?: FormFieldDefinition[];
  dynamicFields?: FormFieldDefinition[];
  /** @deprecated Pass staticFields + dynamicFields instead */
  fields?: FormFieldDefinition[];
  initialValues?: Record<string, unknown>;
  onHide: () => void;
  onSave: (values: Record<string, unknown>) => Promise<void>;
  isSaving?: boolean;
}

function renderInput(
  field: FormFieldDefinition,
  value: unknown,
  onChange: (next: unknown) => void,
) {
  const type = field.fieldType.toLowerCase();

  if (type === 'boolean' || type === 'toggle') {
    return (
      <Form.Check
        type="switch"
        id={`field-${field.fieldKey}`}
        label={value ? 'Yes' : 'No'}
        checked={Boolean(value)}
        onChange={(e) => onChange(e.target.checked)}
      />
    );
  }

  if (type === 'date') {
    return (
      <Form.Control
        type="date"
        value={value ? String(value).slice(0, 10) : ''}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  if (type === 'datetime') {
    return (
      <Form.Control
        type="datetime-local"
        value={value ? String(value).slice(0, 16) : ''}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  if (type === 'number' || type === 'bigint') {
    return (
      <Form.Control
        type="number"
        value={value === '' || value === null || value === undefined ? '' : String(value)}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
      />
    );
  }

  if (type === 'json' || type === 'textarea') {
    return (
      <Form.Control
        as="textarea"
        rows={3}
        value={value == null ? '' : String(value)}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  if (type === 'dropdown' && field.datasource) {
    return (
      <Form.Control
        value={value == null ? '' : String(value)}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Datasource: ${field.datasource}`}
      />
    );
  }

  return (
    <Form.Control
      type="text"
      value={value == null ? '' : String(value)}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function FieldGroup({
  field,
  value,
  onChange,
}: {
  field: FormFieldDefinition;
  value: unknown;
  onChange: (next: unknown) => void;
}) {
  return (
    <Form.Group className="mb-3" key={field.fieldKey}>
      <Form.Label className="d-flex align-items-center gap-2">
        <span>
          {field.label}
          {field.isMandatory && <span className="text-danger ms-1">*</span>}
        </span>
        {field.isDynamic && (
          <Badge bg="info" className="fw-normal">
            Dynamic
          </Badge>
        )}
      </Form.Label>
      {renderInput(field, value, onChange)}
    </Form.Group>
  );
}

export default function DynamicEntityFormDrawer({
  show,
  title,
  staticFields = [],
  dynamicFields = [],
  fields,
  initialValues,
  onHide,
  onSave,
  isSaving = false,
}: DynamicEntityFormDrawerProps) {
  const resolvedStatic = fields?.filter((field) => !field.isDynamic) ?? staticFields;
  const resolvedDynamic = fields?.filter((field) => field.isDynamic) ?? dynamicFields;
  const allFields = [...resolvedStatic, ...resolvedDynamic];

  const [values, setValues] = useState<Record<string, unknown>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!show) return;
    const next: Record<string, unknown> = {};
    allFields.forEach((field) => {
      next[field.fieldKey] = initialValues?.[field.fieldKey] ?? '';
      const type = field.fieldType.toLowerCase();
      if ((type === 'boolean' || type === 'toggle') && initialValues?.[field.fieldKey] === undefined) {
        next[field.fieldKey] = false;
      }
    });
    setValues(next);
    setSaveError(null);
  }, [show, resolvedStatic, resolvedDynamic, initialValues]);

  const updateValue = (fieldKey: string, next: unknown) => {
    setValues((prev) => ({ ...prev, [fieldKey]: next }));
  };

  const handleSave = async () => {
    const missing = allFields
      .filter((field) => field.isMandatory)
      .find((field) => {
        const value = values[field.fieldKey];
        return value === '' || value === null || value === undefined;
      });

    if (missing) {
      setSaveError(`${missing.label} is required.`);
      return;
    }

    setSaveError(null);
    try {
      await onSave(values);
      onHide();
    } catch {
      setSaveError('Save failed. Check required fields and API connection.');
    }
  };

  return (
    <Offcanvas show={show} onHide={onHide} placement="end" className="ums-drawer ums-drawer--lg">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>{title}</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        <p className="ums-form-section-hint">
          Standard fields come from Map Fields configuration. Dynamic fields are saved as JSON on the
          table record.
        </p>

        {allFields.length === 0 ? (
          <p className="text-muted">No editable fields configured in Map Fields.</p>
        ) : (
          <>
            {resolvedStatic.length > 0 && (
              <div className="mb-3">
                <h3 className="h6 fw-semibold mb-3">Standard Fields</h3>
                {resolvedStatic.map((field) => (
                  <FieldGroup
                    key={field.fieldKey}
                    field={field}
                    value={values[field.fieldKey]}
                    onChange={(next) => updateValue(field.fieldKey, next)}
                  />
                ))}
              </div>
            )}

            {resolvedDynamic.length > 0 && (
              <div className="mb-3">
                <h3 className="h6 fw-semibold mb-3">Dynamic Fields</h3>
                {resolvedDynamic.map((field) => (
                  <FieldGroup
                    key={field.fieldKey}
                    field={field}
                    value={values[field.fieldKey]}
                    onChange={(next) => updateValue(field.fieldKey, next)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {saveError && <div className="alert alert-danger py-2">{saveError}</div>}

        <div className="mt-auto pt-3 border-top d-flex justify-content-end gap-2">
          <Button variant="outline-secondary" onClick={onHide} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => void handleSave()}
            disabled={isSaving || allFields.length === 0}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
