import { DEFAULT_BUID } from '@core/api/apiConfig';
import {
  fetchFormFieldMapping,
  fetchFormRegistryDropdown,
} from '@modules/lims/api/mapFieldsApi';
import type {
  DynamicField,
  FieldConfiguration,
  FormFieldMapping,
  FormRegistryItem,
} from '@modules/lims/configuration/types/mapFieldsTypes';
import type { GridColumn } from '@shared/types/common';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildGridColumnsFromMapping,
  findDynamicValuesFieldKey,
  getDynamicFormFieldDefinitions,
  getSearchableFieldKeys,
  getStaticFormFieldDefinitions,
  type FormFieldDefinition,
} from '../utils/formFieldUtils';

export interface UseMapFieldsOptions {
  buid?: number;
  pageName?: string;
  enabled?: boolean;
}

export interface UseMapFieldsResult {
  mapping: FormFieldMapping | null;
  fieldConfigurations: FieldConfiguration[];
  dynamicFields: DynamicField[];
  staticFormFields: FormFieldDefinition[];
  dynamicFormFields: FormFieldDefinition[];
  formFields: FormFieldDefinition[];
  gridColumns: GridColumn<Record<string, unknown>>[];
  dynamicValuesFieldKey: string | null;
  searchableFieldKeys: string[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

export function findFormByPageName(
  forms: FormRegistryItem[],
  pageName: string,
): FormRegistryItem | undefined {
  const target = normalizeKey(pageName);
  if (!target) return undefined;

  return forms.find((form) => {
    const candidates = [form.name, form.code, form.tableName];
    return candidates.some((candidate) => {
      const normalized = normalizeKey(candidate);
      return (
        normalized === target ||
        normalized.includes(target) ||
        target.includes(normalized)
      );
    });
  });
}

export async function fetchMapFieldsByPageName(
  pageName: string,
  buid: number = DEFAULT_BUID,
): Promise<FormFieldMapping | null> {
  const forms = await fetchFormRegistryDropdown(buid);
  const form = findFormByPageName(forms, pageName);
  if (!form) return null;

  return fetchFormFieldMapping(form.publicId);
}

export function useMapFields({
  buid = DEFAULT_BUID,
  pageName,
  enabled,
}: UseMapFieldsOptions = {}): UseMapFieldsResult {
  const isEnabled = enabled ?? Boolean(pageName);

  const [mapping, setMapping] = useState<FormFieldMapping | null>(null);
  const [isLoading, setIsLoading] = useState(isEnabled);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isEnabled || !pageName) {
      setMapping(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchMapFieldsByPageName(pageName, buid);
      if (!result) {
        setMapping(null);
        setError(
          `No Map Fields configuration found for "${pageName}". Configure the form in Map Fields.`,
        );
        return;
      }
      setMapping(result);
    } catch {
      setMapping(null);
      setError('Unable to load Map Fields configuration. Ensure LifeScience.API is running.');
    } finally {
      setIsLoading(false);
    }
  }, [buid, isEnabled, pageName]);

  useEffect(() => {
    void load();
  }, [load]);

  const fieldConfigurations = mapping?.fieldConfigurations ?? [];
  const dynamicFields = mapping?.dynamicFields ?? [];

  const dynamicValuesFieldKey = useMemo(
    () => findDynamicValuesFieldKey(fieldConfigurations),
    [fieldConfigurations],
  );

  const staticFormFields = useMemo(
    () => getStaticFormFieldDefinitions(fieldConfigurations, dynamicValuesFieldKey, 'create'),
    [fieldConfigurations, dynamicValuesFieldKey],
  );

  const dynamicFormFields = useMemo(
    () => getDynamicFormFieldDefinitions(dynamicFields),
    [dynamicFields],
  );

  const formFields = useMemo(
    () => [...staticFormFields, ...dynamicFormFields],
    [staticFormFields, dynamicFormFields],
  );

  const gridColumns = useMemo(
    () => buildGridColumnsFromMapping(fieldConfigurations, dynamicFields),
    [fieldConfigurations, dynamicFields],
  );

  const searchableFieldKeys = useMemo(
    () => getSearchableFieldKeys(fieldConfigurations, dynamicFields),
    [fieldConfigurations, dynamicFields],
  );

  return {
    mapping,
    fieldConfigurations,
    dynamicFields,
    staticFormFields,
    dynamicFormFields,
    formFields,
    gridColumns,
    dynamicValuesFieldKey,
    searchableFieldKeys,
    isLoading,
    error,
    reload: load,
  };
}
