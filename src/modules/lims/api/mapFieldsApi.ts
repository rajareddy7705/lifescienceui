import apiClient from '@core/api/apiClient';
import { unwrapListData, unwrapObjectData } from '@core/api/apiTypes';
import type {
  DynamicField,
  FieldConfiguration,
  FormFieldMapping,
  FormMappingMetadata,
  FormRegistryItem,
} from '../configuration/types/mapFieldsTypes';
import { LIMS_ENDPOINTS } from './limsEndpoints';

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function toBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1 || value === '1') return true;
  if (value === 'false' || value === 0 || value === '0') return false;
  return fallback;
}

function toStringValue(value: unknown, fallback = ''): string {
  return value == null ? fallback : String(value);
}

function normalizeFormRegistryItem(raw: unknown): FormRegistryItem | null {
  const row = asRecord(raw);
  if (!row) return null;

  const publicId = toStringValue(row.publicId ?? row.PublicId ?? row.publicID);
  if (!publicId) return null;

  return {
    publicId,
    name: toStringValue(row.name ?? row.Name),
    code: toStringValue(row.code ?? row.Code),
    tableName: toStringValue(row.tableName ?? row.TableName),
    buid: toNumber(row.buid ?? row.BUID ?? row.Buid),
  };
}

function normalizeMetadata(raw: unknown): FormMappingMetadata | null {
  const row = asRecord(raw);
  if (!row) return null;

  const publicId = toStringValue(row.publicId ?? row.PublicId);
  const formId = toNumber(row.formId ?? row.FormId);

  if (!publicId && !formId) return null;

  return {
    formId,
    formKey: toStringValue(row.formKey ?? row.FormKey),
    formName: toStringValue(row.formName ?? row.FormName),
    tableName: toStringValue(row.tableName ?? row.TableName),
    publicId,
    buid: toNumber(row.buid ?? row.BUID),
    description: toStringValue(row.description ?? row.Description),
    fieldConfigurationCount: toNumber(row.fieldConfigurationCount ?? row.FieldConfigurationCount),
    dynamicFieldCount: toNumber(row.dynamicFieldCount ?? row.DynamicFieldCount),
    activeDynamicFieldCount: toNumber(
      row.activeDynamicFieldCount ?? row.ActiveDynamicFieldCount,
    ),
    inactiveDynamicFieldCount: toNumber(
      row.inactiveDynamicFieldCount ?? row.InactiveDynamicFieldCount,
    ),
  };
}

function normalizeFieldConfiguration(raw: unknown): FieldConfiguration | null {
  const row = asRecord(raw);
  if (!row) return null;

  const fieldRefId = toNumber(row.fieldRefId ?? row.FieldRefId);
  const fieldKey = toStringValue(row.fieldKey ?? row.FieldKey);

  // customizationId is 0 when no saved customization exists yet — that is valid.
  if (!fieldRefId && !fieldKey) return null;

  return {
    customizationId: toNumber(row.customizationId ?? row.CustomizationId),
    fieldRefId,
    fieldKey,
    defaultLabel: toStringValue(row.defaultLabel ?? row.DefaultLabel),
    fieldType: toStringValue(row.fieldType ?? row.FieldType),
    aliasName: toStringValue(row.aliasName ?? row.AliasName ?? row.defaultLabel ?? row.DefaultLabel),
    isMandatory: toBoolean(row.isMandatory ?? row.IsMandatory),
    isDefaultGridColumn: toBoolean(row.isDefaultGridColumn ?? row.IsDefaultGridColumn),
    sortOrder: toNumber(row.sortOrder ?? row.SortOrder),
    isVisible: toBoolean(row.isVisible ?? row.IsVisible, true),
    isEditable: toBoolean(row.isEditable ?? row.IsEditable, true),
    isSearchable: toBoolean(row.isSearchable ?? row.IsSearchable),
    gridColumnWidth: toNullableNumber(row.gridColumnWidth ?? row.GridColumnWidth),
  };
}

function normalizeDynamicField(raw: unknown, index: number): DynamicField | null {
  const row = asRecord(raw);
  if (!row) return null;

  const fieldKey = toStringValue(row.fieldKey ?? row.FieldKey);
  if (!fieldKey) return null;

  return {
    dynamicFieldId: toNullableNumber(row.dynamicFieldId ?? row.DynamicFieldId ?? row.id ?? row.Id),
    fieldKey,
    label: toStringValue(row.label ?? row.Label ?? row.name ?? row.Name),
    fieldType: toStringValue(row.fieldType ?? row.FieldType ?? row.type ?? row.Type, 'text'),
    datasource: toStringValue(row.datasource ?? row.Datasource ?? row.dataSource ?? row.DataSource),
    parentFieldKey: toStringValue(
      row.parentFieldKey ?? row.ParentFieldKey ?? row.parentField ?? row.ParentField,
    ),
    isMandatory: toBoolean(row.isMandatory ?? row.IsMandatory),
    isActive: toBoolean(row.isActive ?? row.IsActive, true),
    sortOrder: toNumber(row.sortOrder ?? row.SortOrder, index + 1),
  };
}

export function syncMappingMetadata(mapping: FormFieldMapping): FormFieldMapping {
  const activeDynamicFieldCount = mapping.dynamicFields.filter((field) => field.isActive).length;

  return {
    ...mapping,
    metadata: {
      ...mapping.metadata,
      fieldConfigurationCount: mapping.fieldConfigurations.length,
      dynamicFieldCount: mapping.dynamicFields.length,
      activeDynamicFieldCount,
      inactiveDynamicFieldCount: mapping.dynamicFields.length - activeDynamicFieldCount,
    },
  };
}

function normalizeFormFieldMapping(raw: unknown): FormFieldMapping | null {
  const payload = unwrapObjectData<Record<string, unknown>>(raw) ?? asRecord(raw);
  if (!payload) return null;

  const metadata = normalizeMetadata(payload.metadata ?? payload.Metadata);
  if (!metadata) return null;

  const fieldConfigurations = (
    (payload.fieldConfigurations ?? payload.FieldConfigurations ?? []) as unknown[]
  )
    .map(normalizeFieldConfiguration)
    .filter((field): field is FieldConfiguration => field !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const dynamicFields = (
    (payload.dynamicFields ?? payload.DynamicFields ?? []) as unknown[]
  )
    .map(normalizeDynamicField)
    .filter((field): field is DynamicField => field !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return syncMappingMetadata({
    metadata,
    fieldConfigurations,
    dynamicFields,
  });
}

export async function fetchFormRegistryDropdown(buid: number): Promise<FormRegistryItem[]> {
  const { data } = await apiClient.get<unknown>(LIMS_ENDPOINTS.formBuilder.formsDropdown(buid));
  return unwrapListData<unknown>(data)
    .map(normalizeFormRegistryItem)
    .filter((item): item is FormRegistryItem => item !== null);
}

export async function fetchFormFieldMapping(publicId: string): Promise<FormFieldMapping> {
  const { data } = await apiClient.get<unknown>(
    LIMS_ENDPOINTS.formBuilder.formDetails(publicId),
  );

  const mapping = normalizeFormFieldMapping(data);
  if (!mapping) {
    throw new Error('Invalid field mapping response from server.');
  }

  return mapping;
}

export async function saveFormFieldMapping(mapping: FormFieldMapping): Promise<FormFieldMapping> {
  const payload = syncMappingMetadata(mapping);
  const { data } = await apiClient.put<unknown>(
    LIMS_ENDPOINTS.formBuilder.formSave(payload.metadata.publicId),
    {
      metadata: payload.metadata,
      fieldConfigurations: payload.fieldConfigurations,
      dynamicFields: payload.dynamicFields,
    },
  );

  const saved = normalizeFormFieldMapping(data);
  if (!saved) {
    throw new Error('Invalid save response from server.');
  }

  return saved;
}
