import type { DynamicField, FieldConfiguration } from '@modules/lims/configuration/types/mapFieldsTypes';
import type { GridColumn } from '@shared/types/common';
import ActiveStatusBadge from '../components/ActiveStatusBadge';
import ApprovalStatusBadge from '../components/ApprovalStatusBadge';

const SKIP_FORM_TYPES = new Set(['hidden', 'uuid']);

export interface FormFieldDefinition {
  fieldKey: string;
  label: string;
  fieldType: string;
  isMandatory: boolean;
  datasource?: string;
  isDynamic?: boolean;
}

/** Map Fields DB column key → ASP.NET API JSON property (PascalCase). */
export function fieldKeyToApiProperty(fieldKey: string): string {
  return toPascalCase(fieldKey);
}

function isBooleanField(fieldKey: string, fieldType?: string): boolean {
  const type = fieldType?.toLowerCase() ?? '';
  if (type === 'boolean' || type === 'toggle') return true;
  const key = normalizeFieldKey(fieldKey);
  return key === 'isactive' || key.endsWith('active');
}

function coerceApiValue(value: unknown, fieldKey?: string, fieldType?: string): unknown {
  const type = fieldType?.toLowerCase() ?? '';

  if (value === '' || value === undefined) {
    return null;
  }

  if (isBooleanField(fieldKey ?? '', fieldType)) {
    if (typeof value === 'boolean') return value;
    if (value === 'true' || value === 1 || value === '1') return true;
    if (value === 'false' || value === 0 || value === '0') return false;
    return Boolean(value);
  }

  if (type === 'number' || type === 'bigint') {
    if (value === null) return null;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  if (type === 'json') {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }

  return value;
}

function snakeToCamel(value: string): string {
  return value.replace(/_([a-z])/gi, (_, char: string) => char.toUpperCase());
}

function toPascalCase(value: string): string {
  const camel = snakeToCamel(value);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

function normalizeFieldKey(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

/** Column that stores dynamic field values as JSON on the entity table. */
export function findDynamicValuesFieldKey(fields: FieldConfiguration[]): string | null {
  const match = fields.find((field) => {
    const key = normalizeFieldKey(field.fieldKey);
    const type = field.fieldType.toLowerCase();
    return (
      key === 'dynamicvalues' ||
      key.includes('dynamicvalues') ||
      (type === 'json' && key.includes('dynamic'))
    );
  });
  return match?.fieldKey ?? null;
}

function isDynamicValuesStorageField(
  field: FieldConfiguration,
  dynamicValuesFieldKey: string | null,
): boolean {
  if (!dynamicValuesFieldKey) return false;
  return normalizeFieldKey(field.fieldKey) === normalizeFieldKey(dynamicValuesFieldKey);
}

export function parseDynamicValuesJson(
  row: Record<string, unknown>,
  dynamicValuesFieldKey: string | null,
): Record<string, unknown> {
  if (!dynamicValuesFieldKey) return {};

  const raw = resolveRowValue(row, dynamicValuesFieldKey);
  if (!raw) return {};

  if (typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }

  return {};
}

/** Read a row value using fieldKey and common API casing variants. */
export function resolveRowValue(row: Record<string, unknown>, fieldKey: string): unknown {
  const camel = snakeToCamel(fieldKey);
  const pascal = toPascalCase(fieldKey);
  const keys = [fieldKey, camel, pascal, fieldKey.toLowerCase()];

  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) {
      return row[key];
    }
  }
  return '';
}

export function resolveDynamicFieldValue(
  row: Record<string, unknown>,
  fieldKey: string,
  dynamicValuesFieldKey: string | null,
): unknown {
  const direct = resolveRowValue(row, fieldKey);
  if (direct !== '' && direct !== null && direct !== undefined) return direct;

  const dynamicValues = parseDynamicValuesJson(row, dynamicValuesFieldKey);
  return dynamicValues[fieldKey] ?? '';
}

export function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function getGridFieldConfigurations(
  fields: FieldConfiguration[],
  dynamicValuesFieldKey: string | null,
): FieldConfiguration[] {
  const gridFields = fields
    .filter(
      (field) =>
        field.isDefaultGridColumn &&
        field.isVisible &&
        !isDynamicValuesStorageField(field, dynamicValuesFieldKey),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (gridFields.length > 0) return gridFields;

  return fields
    .filter((field) => {
      const type = field.fieldType.toLowerCase();
      return (
        field.isVisible &&
        !SKIP_FORM_TYPES.has(type) &&
        type !== 'json' &&
        !isDynamicValuesStorageField(field, dynamicValuesFieldKey)
      );
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getStaticFormFieldDefinitions(
  fields: FieldConfiguration[],
  dynamicValuesFieldKey: string | null,
  mode: 'create' | 'edit' = 'create',
): FormFieldDefinition[] {
  return fields
    .filter((field) => {
      if (!field.isVisible || !field.isEditable) return false;
      if (isDynamicValuesStorageField(field, dynamicValuesFieldKey)) return false;
      const type = field.fieldType.toLowerCase();
      if (SKIP_FORM_TYPES.has(type)) return false;
      if (mode === 'create' && type === 'uuid') return false;
      if (type === 'json') return false;
      return true;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((field) => ({
      fieldKey: field.fieldKey,
      label: field.aliasName || field.defaultLabel || field.fieldKey,
      fieldType: field.fieldType,
      isMandatory: field.isMandatory,
      isDynamic: false,
    }));
}

export function getDynamicFormFieldDefinitions(
  dynamicFields: DynamicField[] = [],
): FormFieldDefinition[] {
  return dynamicFields
    .filter((field) => field.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((field) => ({
      fieldKey: field.fieldKey,
      label: field.label || field.fieldKey,
      fieldType: field.fieldType,
      isMandatory: field.isMandatory,
      datasource: field.datasource,
      isDynamic: true,
    }));
}

export function getFormFieldDefinitions(
  fields: FieldConfiguration[],
  dynamicFields: DynamicField[] = [],
  mode: 'create' | 'edit' = 'create',
): FormFieldDefinition[] {
  const dynamicValuesFieldKey = findDynamicValuesFieldKey(fields);
  return [
    ...getStaticFormFieldDefinitions(fields, dynamicValuesFieldKey, mode),
    ...getDynamicFormFieldDefinitions(dynamicFields),
  ];
}

export function buildDynamicGridColumns(
  dynamicFields: DynamicField[],
  dynamicValuesFieldKey: string | null,
): GridColumn<Record<string, unknown>>[] {
  return dynamicFields
    .filter((field) => field.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((field) => ({
      key: `dynamic:${field.fieldKey}`,
      header: field.label || field.fieldKey,
      width: '120px',
      render: (row) =>
        formatCellValue(resolveDynamicFieldValue(row, field.fieldKey, dynamicValuesFieldKey)),
    }));
}

export function buildGridColumnsFromMapping(
  fields: FieldConfiguration[],
  dynamicFields: DynamicField[] = [],
): GridColumn<Record<string, unknown>>[] {
  const dynamicValuesFieldKey = findDynamicValuesFieldKey(fields);
  const staticColumns = getGridFieldConfigurations(fields, dynamicValuesFieldKey).map((field) => {
    const header = field.aliasName || field.defaultLabel || field.fieldKey;
    const width = field.gridColumnWidth ? `${field.gridColumnWidth}px` : undefined;
    const fieldKey = field.fieldKey;
    const type = field.fieldType.toLowerCase();

    if (type === 'boolean' || type === 'toggle' || fieldKey.toLowerCase().includes('is_active')) {
      return {
        key: fieldKey,
        header,
        width,
        render: (row: Record<string, unknown>) => (
          <ActiveStatusBadge isActive={Boolean(resolveRowValue(row, fieldKey))} />
        ),
      };
    }

    if (fieldKey.toLowerCase().includes('approval_status')) {
      return {
        key: fieldKey,
        header,
        width,
        render: (row: Record<string, unknown>) => (
          <ApprovalStatusBadge status={String(resolveRowValue(row, fieldKey) || '')} />
        ),
      };
    }

    return {
      key: fieldKey,
      header,
      width,
      render: (row: Record<string, unknown>) => formatCellValue(resolveRowValue(row, fieldKey)),
    };
  });

  return [...staticColumns, ...buildDynamicGridColumns(dynamicFields, dynamicValuesFieldKey)];
}

export function buildMapFieldsSavePayload(
  values: Record<string, unknown>,
  staticFields: FormFieldDefinition[],
  dynamicFields: FormFieldDefinition[],
  dynamicValuesFieldKey: string | null,
): Record<string, unknown> {
  const staticByKey = new Map(staticFields.map((field) => [field.fieldKey, field]));
  const dynamicKeys = new Set(dynamicFields.map((field) => field.fieldKey));

  const payload: Record<string, unknown> = {};
  const dynamicJson: Record<string, unknown> = {};

  Object.entries(values).forEach(([key, value]) => {
    if (dynamicKeys.has(key)) {
      const dynamicField = dynamicFields.find((field) => field.fieldKey === key);
      const coerced = coerceApiValue(value, key, dynamicField?.fieldType);
      if (coerced !== null && coerced !== undefined && coerced !== '') {
        dynamicJson[key] = coerced;
      }
      return;
    }

    const staticField = staticByKey.get(key);
    if (!staticField) return;

    const apiKey = fieldKeyToApiProperty(key);
    const coerced = coerceApiValue(value, key, staticField.fieldType);
    if (coerced !== null && coerced !== undefined) {
      payload[apiKey] = coerced;
    }
  });

  if (Object.keys(dynamicJson).length > 0) {
    const storageKey = dynamicValuesFieldKey ?? 'dynamic_values';
    payload[fieldKeyToApiProperty(storageKey)] = dynamicJson;
  }

  return payload;
}

export function rowToFormValues(
  row: Record<string, unknown>,
  staticFields: FormFieldDefinition[],
  dynamicFields: FormFieldDefinition[],
  dynamicValuesFieldKey: string | null,
): Record<string, unknown> {
  const values: Record<string, unknown> = {};

  staticFields.forEach((field) => {
    values[field.fieldKey] = resolveRowValue(row, field.fieldKey);
  });

  const dynamicValues = parseDynamicValuesJson(row, dynamicValuesFieldKey);
  dynamicFields.forEach((field) => {
    values[field.fieldKey] = dynamicValues[field.fieldKey] ?? '';
  });

  return values;
}

export function getSearchableFieldKeys(
  fields: FieldConfiguration[],
  dynamicFields: DynamicField[] = [],
): string[] {
  const staticKeys = fields
    .filter((field) => field.isSearchable && field.isVisible)
    .map((field) => field.fieldKey);

  const dynamicKeys = dynamicFields
    .filter((field) => field.isActive)
    .map((field) => field.fieldKey);

  return [...staticKeys, ...dynamicKeys];
}

export function matchesSearchTerm(
  row: Record<string, unknown>,
  term: string,
  fieldKeys: string[],
  dynamicValuesFieldKey: string | null,
  dynamicFieldKeys: string[],
): boolean {
  if (!term) return true;

  const staticMatch = fieldKeys.some((fieldKey) =>
    String(resolveRowValue(row, fieldKey)).toLowerCase().includes(term),
  );
  if (staticMatch) return true;

  return dynamicFieldKeys.some((fieldKey) =>
    String(resolveDynamicFieldValue(row, fieldKey, dynamicValuesFieldKey))
      .toLowerCase()
      .includes(term),
  );
}
