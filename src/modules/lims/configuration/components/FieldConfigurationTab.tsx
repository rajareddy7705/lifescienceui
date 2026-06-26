import { useMemo, useState } from 'react';
import { Badge, Form } from 'react-bootstrap';
import { DataGrid, SearchBox } from '@shared/components';
import type { GridColumn } from '@shared/types/common';
import type {
  FieldConfiguration,
  FieldConfigurationToggleKey,
} from '../types/mapFieldsTypes';

interface FieldConfigurationTabProps {
  fields: FieldConfiguration[];
  onChange: (fields: FieldConfiguration[]) => void;
  isLoading?: boolean;
}

const TOGGLE_COLUMNS: { key: FieldConfigurationToggleKey; label: string }[] = [
  { key: 'isVisible', label: 'Visible' },
  { key: 'isEditable', label: 'Editable' },
  { key: 'isSearchable', label: 'Searchable' },
  { key: 'isDefaultGridColumn', label: 'Grid Column' },
  { key: 'isMandatory', label: 'Mandatory' },
];

/** Stable row key — fieldRefId is unique; customizationId may be 0 for all new fields. */
function fieldRowKey(field: FieldConfiguration): string {
  return String(field.fieldRefId || field.fieldKey);
}

export default function FieldConfigurationTab({
  fields,
  onChange,
  isLoading = false,
}: FieldConfigurationTabProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return fields;
    return fields.filter(
      (field) =>
        field.fieldKey.toLowerCase().includes(query) ||
        field.defaultLabel.toLowerCase().includes(query) ||
        field.aliasName.toLowerCase().includes(query) ||
        field.fieldType.toLowerCase().includes(query),
    );
  }, [fields, search]);

  const updateField = (rowKey: string, updates: Partial<FieldConfiguration>) => {
    onChange(
      fields.map((field) =>
        fieldRowKey(field) === rowKey ? { ...field, ...updates } : field,
      ),
    );
  };

  const handleToggle = (rowKey: string, key: FieldConfigurationToggleKey) => {
    const field = fields.find((item) => fieldRowKey(item) === rowKey);
    if (!field) return;
    updateField(rowKey, { [key]: !field[key] });
  };

  const columns: GridColumn<FieldConfiguration>[] = [
    {
      key: 'fieldKey',
      header: 'Field Key',
      width: '12%',
      render: (row) => <code className="mf-field-key">{row.fieldKey}</code>,
    },
    {
      key: 'defaultLabel',
      header: 'Default Label',
      width: '12%',
      render: (row) => <span className="text-muted">{row.defaultLabel}</span>,
    },
    {
      key: 'aliasName',
      header: 'Alias Name',
      width: '14%',
      render: (row) => {
        const rowKey = fieldRowKey(row);
        return (
          <Form.Control
            type="text"
            size="sm"
            value={row.aliasName}
            onChange={(e) => updateField(rowKey, { aliasName: e.target.value })}
            className="mf-alias-input"
            aria-label={`Alias for ${row.fieldKey}`}
          />
        );
      },
    },
    {
      key: 'fieldType',
      header: 'Type',
      width: '8%',
      render: (row) => (
        <Badge bg="light" text="dark" className="mf-type-badge">
          {row.fieldType}
        </Badge>
      ),
    },
    {
      key: 'sortOrder',
      header: 'Order',
      width: '6%',
      render: (row) => <span className="text-muted">{row.sortOrder}</span>,
    },
    ...TOGGLE_COLUMNS.map((column) => ({
      key: column.key,
      header: column.label,
      width: '9%',
      render: (row: FieldConfiguration) => {
        const rowKey = fieldRowKey(row);
        return (
          <div className="text-center">
            <Form.Check
              type="switch"
              id={`${rowKey}-${column.key}`}
              checked={row[column.key]}
              onChange={() => handleToggle(rowKey, column.key)}
              aria-label={`${column.label} for ${row.fieldKey}`}
              className="mf-toggle-switch d-inline-flex justify-content-center"
            />
          </div>
        );
      },
    })),
    {
      key: 'gridColumnWidth',
      header: 'Grid Width',
      width: '8%',
      render: (row) => (
        <span className="text-muted small">{row.gridColumnWidth ?? '—'}</span>
      ),
    },
  ];

  return (
    <div>
      <div className="mf-tab-toolbar mb-3">
        <div className="mf-tab-search">
          <SearchBox value={search} onChange={setSearch} placeholder="Search fields..." />
        </div>
        <span className="text-muted small">
          {filtered.length} of {fields.length} fields
        </span>
      </div>

      <DataGrid<FieldConfiguration>
        columns={columns}
        data={filtered}
        keyField="fieldRefId"
        isLoading={isLoading}
        emptyMessage="No fields match your search."
      />
    </div>
  );
}
