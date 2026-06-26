export interface FormRegistryItem {
  publicId: string;
  name: string;
  code: string;
  tableName: string;
  buid?: number;
}

export interface FormMappingMetadata {
  formId: number;
  formKey: string;
  formName: string;
  tableName: string;
  publicId: string;
  buid: number;
  description: string;
  fieldConfigurationCount: number;
  dynamicFieldCount: number;
  activeDynamicFieldCount: number;
  inactiveDynamicFieldCount: number;
}

export interface FieldConfiguration {
  customizationId: number;
  fieldRefId: number;
  fieldKey: string;
  defaultLabel: string;
  fieldType: string;
  aliasName: string;
  isMandatory: boolean;
  isDefaultGridColumn: boolean;
  sortOrder: number;
  isVisible: boolean;
  isEditable: boolean;
  isSearchable: boolean;
  gridColumnWidth: number | null;
}

export interface DynamicField {
  dynamicFieldId: number | null;
  fieldKey: string;
  label: string;
  fieldType: string;
  datasource: string;
  parentFieldKey: string;
  isMandatory: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface FormFieldMapping {
  metadata: FormMappingMetadata;
  fieldConfigurations: FieldConfiguration[];
  dynamicFields: DynamicField[];
}

export interface DynamicFieldFormState {
  fieldKey: string;
  label: string;
  fieldType: string;
  datasource: string;
  parentFieldKey: string;
  isMandatory: boolean;
  isActive: boolean;
}

export type FieldConfigurationToggleKey =
  | 'isVisible'
  | 'isEditable'
  | 'isSearchable'
  | 'isDefaultGridColumn'
  | 'isMandatory';
