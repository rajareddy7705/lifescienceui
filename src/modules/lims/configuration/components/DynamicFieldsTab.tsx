import { useMemo, useState } from 'react';
import { Badge, Button, Form } from 'react-bootstrap';
import { DataGrid } from '@shared/components';
import type { GridColumn } from '@shared/types/common';
import AddDynamicFieldDrawer from './AddDynamicFieldDrawer';
import type { DynamicField, DynamicFieldFormState } from '../types/mapFieldsTypes';

interface DynamicFieldsTabProps {
  fields: DynamicField[];
  onChange: (fields: DynamicField[]) => void;
  isLoading?: boolean;
}

function fieldRowKey(field: DynamicField): string {
  return String(field.dynamicFieldId ?? field.fieldKey);
}

export default function DynamicFieldsTab({
  fields,
  onChange,
  isLoading = false,
}: DynamicFieldsTabProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingField, setEditingField] = useState<DynamicField | null>(null);

  const handleAdd = () => {
    setEditingField(null);
    setDrawerOpen(true);
  };

  const handleEdit = (field: DynamicField) => {
    setEditingField(field);
    setDrawerOpen(true);
  };

  const handleToggleActive = (fieldKey: string) => {
    onChange(
      fields.map((field) =>
        field.fieldKey === fieldKey ? { ...field, isActive: !field.isActive } : field,
      ),
    );
  };

  const handleSave = (form: DynamicFieldFormState) => {
    if (editingField) {
      onChange(
        fields.map((field) =>
          field.fieldKey === editingField.fieldKey
            ? {
                ...field,
                label: form.label,
                fieldType: form.fieldType,
                datasource: form.datasource,
                parentFieldKey: form.parentFieldKey,
                isMandatory: form.isMandatory,
                isActive: form.isActive,
              }
            : field,
        ),
      );
      return;
    }

    const newField: DynamicField = {
      dynamicFieldId: null,
      fieldKey: form.fieldKey,
      label: form.label,
      fieldType: form.fieldType,
      datasource: form.datasource,
      parentFieldKey: form.parentFieldKey,
      isMandatory: form.isMandatory,
      isActive: form.isActive,
      sortOrder: fields.length + 1,
    };
    onChange([...fields, newField]);
  };

  const getParentLabel = (parentKey: string) => {
    if (!parentKey) return '—';
    const parent = fields.find((field) => field.fieldKey === parentKey);
    return parent ? parent.label : parentKey;
  };

  const columns: GridColumn<DynamicField>[] = useMemo(
    () => [
      {
        key: 'fieldKey',
        header: 'Field Key',
        render: (row) => <code className="mf-field-key">{row.fieldKey}</code>,
      },
      {
        key: 'label',
        header: 'Label',
      },
      {
        key: 'fieldType',
        header: 'Type',
        render: (row) => (
          <Badge bg="light" text="dark" className="mf-type-badge">
            {row.fieldType}
          </Badge>
        ),
      },
      {
        key: 'datasource',
        header: 'Datasource',
        render: (row) => (
          <span className={row.fieldType !== 'dropdown' ? 'text-muted' : undefined}>
            {row.fieldType === 'dropdown' && row.datasource ? row.datasource : '—'}
          </span>
        ),
      },
      {
        key: 'parentFieldKey',
        header: 'Parent Field',
        render: (row) => (
          <span className="text-muted small">{getParentLabel(row.parentFieldKey)}</span>
        ),
      },
      {
        key: 'isMandatory',
        header: 'Mandatory',
        render: (row) => (
          <div className="text-center">
            {row.isMandatory ? (
              <i className="bi bi-check-circle-fill text-success" title="Mandatory" />
            ) : (
              <i className="bi bi-dash text-muted" title="Optional" />
            )}
          </div>
        ),
      },
      {
        key: 'isActive',
        header: 'Status',
        render: (row) => (
          <div className="text-center">
            <Form.Check
              type="switch"
              id={`active-${fieldRowKey(row)}`}
              checked={row.isActive}
              onChange={() => handleToggleActive(row.fieldKey)}
              aria-label={`Toggle active for ${row.fieldKey}`}
              className="mf-toggle-switch d-inline-flex justify-content-center"
            />
          </div>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (row) => (
          <div className="text-center">
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none"
              onClick={() => handleEdit(row)}
              aria-label={`Edit ${row.fieldKey}`}
            >
              <i className="bi bi-pencil" />
            </Button>
          </div>
        ),
      },
    ],
    [fields],
  );

  const activeCount = fields.filter((field) => field.isActive).length;

  return (
    <div>
      <div className="mf-tab-toolbar mb-3">
        <span className="text-muted small">
          {fields.length} dynamic field{fields.length !== 1 ? 's' : ''}
          {' · '}
          {activeCount} active
        </span>
        <Button variant="primary" size="sm" onClick={handleAdd}>
          <i className="bi bi-plus-lg me-1" />
          Add field
        </Button>
      </div>

      <DataGrid<DynamicField>
        columns={columns}
        data={fields}
        keyField="fieldKey"
        isLoading={isLoading}
        emptyMessage='No dynamic fields configured. Click "Add field" to create one.'
      />

      <AddDynamicFieldDrawer
        show={drawerOpen}
        onHide={() => setDrawerOpen(false)}
        onSave={handleSave}
        editingField={editingField}
        existingFields={fields}
      />
    </div>
  );
}
