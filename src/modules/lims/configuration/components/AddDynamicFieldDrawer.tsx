import { useEffect, useState } from 'react';
import { Button, Form, Offcanvas } from 'react-bootstrap';
import { DATASOURCE_OPTIONS, DYNAMIC_FIELD_TYPES } from '../hardcoded';
import type { DynamicField, DynamicFieldFormState } from '../types/mapFieldsTypes';

interface AddDynamicFieldDrawerProps {
  show: boolean;
  onHide: () => void;
  onSave: (field: DynamicFieldFormState) => void;
  editingField: DynamicField | null;
  existingFields: DynamicField[];
}

const EMPTY_FORM: DynamicFieldFormState = {
  fieldKey: '',
  label: '',
  fieldType: 'text',
  datasource: '',
  parentFieldKey: '',
  isMandatory: false,
  isActive: true,
};

export default function AddDynamicFieldDrawer({
  show,
  onHide,
  onSave,
  editingField,
  existingFields,
}: AddDynamicFieldDrawerProps) {
  const [form, setForm] = useState<DynamicFieldFormState>(EMPTY_FORM);
  const [keyError, setKeyError] = useState('');

  const isEdit = editingField !== null;
  const isDropdown = form.fieldType === 'dropdown';

  const parentOptions = existingFields.filter(
    (field) => field.fieldKey !== form.fieldKey && field.isActive,
  );

  const resetAndClose = () => {
    setForm(EMPTY_FORM);
    setKeyError('');
    onHide();
  };

  useEffect(() => {
    if (!show) return;

    if (editingField) {
      setForm({
        fieldKey: editingField.fieldKey,
        label: editingField.label,
        fieldType: editingField.fieldType,
        datasource: editingField.datasource,
        parentFieldKey: editingField.parentFieldKey,
        isMandatory: editingField.isMandatory,
        isActive: editingField.isActive,
      });
    } else {
      setForm(EMPTY_FORM);
    }

    setKeyError('');
  }, [show, editingField]);

  const validateKey = (key: string): boolean => {
    if (!key.trim()) {
      setKeyError('Field key is required.');
      return false;
    }

    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(key)) {
      setKeyError('Use letters, numbers, and underscores only.');
      return false;
    }

    const duplicate = existingFields.some(
      (field) => field.fieldKey === key && field.fieldKey !== editingField?.fieldKey,
    );

    if (duplicate) {
      setKeyError('This field key already exists for this form.');
      return false;
    }

    setKeyError('');
    return true;
  };

  const handleSave = () => {
    if (!form.label.trim()) return;
    if (!validateKey(form.fieldKey)) return;
    onSave(form);
    resetAndClose();
  };

  const updateField = <K extends keyof DynamicFieldFormState>(
    key: K,
    value: DynamicFieldFormState[K],
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'fieldType' && value !== 'dropdown') {
        next.datasource = '';
      }
      return next;
    });

    if (key === 'fieldKey') {
      setKeyError('');
    }
  };

  return (
    <Offcanvas show={show} onHide={resetAndClose} placement="end" className="mf-drawer">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>{isEdit ? 'Edit Dynamic Field' : 'Add Dynamic Field'}</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>
              Field Key <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              value={form.fieldKey}
              onChange={(e) => updateField('fieldKey', e.target.value)}
              disabled={isEdit}
              placeholder="e.g. LicenseExpiry"
              isInvalid={!!keyError}
            />
            {isEdit && (
              <Form.Text className="text-muted">
                Field key cannot be changed after creation.
              </Form.Text>
            )}
            <Form.Control.Feedback type="invalid">{keyError}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              Label <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              value={form.label}
              onChange={(e) => updateField('label', e.target.value)}
              placeholder="Display label"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Type</Form.Label>
            <Form.Select
              value={form.fieldType}
              onChange={(e) => updateField('fieldType', e.target.value)}
            >
              {DYNAMIC_FIELD_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className={!isDropdown ? 'text-muted' : undefined}>Datasource</Form.Label>
            <Form.Select
              value={form.datasource}
              onChange={(e) => updateField('datasource', e.target.value)}
              disabled={!isDropdown}
              className={!isDropdown ? 'mf-dimmed-select' : undefined}
            >
              {DATASOURCE_OPTIONS.map((source) => (
                <option key={source.value || 'empty'} value={source.value}>
                  {source.label}
                </option>
              ))}
            </Form.Select>
            {!isDropdown && (
              <Form.Text className="text-muted">Datasource applies only to dropdown fields.</Form.Text>
            )}
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Parent Field</Form.Label>
            <Form.Select
              value={form.parentFieldKey}
              onChange={(e) => updateField('parentFieldKey', e.target.value)}
            >
              <option value="">None (top-level)</option>
              {parentOptions.map((field) => (
                <option key={field.fieldKey} value={field.fieldKey}>
                  {field.label} ({field.fieldKey})
                </option>
              ))}
            </Form.Select>
            <Form.Text className="text-muted">
              Used for cascaded dropdowns — child options depend on parent selection.
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Check
              type="switch"
              id="df-mandatory"
              label="Mandatory"
              checked={form.isMandatory}
              onChange={(e) => updateField('isMandatory', e.target.checked)}
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Check
              type="switch"
              id="df-active"
              label={form.isActive ? 'Active' : 'Inactive'}
              checked={form.isActive}
              onChange={(e) => updateField('isActive', e.target.checked)}
            />
          </Form.Group>
        </Form>

        <div className="mt-auto pt-3 border-top d-flex gap-2 justify-content-end">
          <Button variant="outline-secondary" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={!form.label.trim() || !form.fieldKey.trim()}
          >
            {isEdit ? 'Update Field' : 'Add Field'}
          </Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
