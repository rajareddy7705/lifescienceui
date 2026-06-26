import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_BUID } from '@core/api/apiConfig';
import {
  fetchFormFieldMapping,
  fetchFormRegistryDropdown,
  saveFormFieldMapping,
  syncMappingMetadata,
} from '../../api/mapFieldsApi';
import { logLimsException } from '../../utils/limsExceptionLogger';
import type { FormFieldMapping, FormRegistryItem } from '../types/mapFieldsTypes';

type LoadState = 'idle' | 'loading-forms' | 'loading-mapping' | 'saving' | 'ready' | 'error';

function cloneMapping(mapping: FormFieldMapping): FormFieldMapping {
  return JSON.parse(JSON.stringify(mapping)) as FormFieldMapping;
}

export function useMapFieldsPage(buid: number = DEFAULT_BUID) {
  const [forms, setForms] = useState<FormRegistryItem[]>([]);
  const [selectedPublicId, setSelectedPublicId] = useState<string | null>(null);
  const [mapping, setMapping] = useState<FormFieldMapping | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [dirtyPublicIds, setDirtyPublicIds] = useState<string[]>([]);

  const workingMappingsRef = useRef<Record<string, FormFieldMapping>>({});
  const dirtyPublicIdsRef = useRef<Set<string>>(new Set());

  const selectedForm = forms.find((form) => form.publicId === selectedPublicId) ?? null;

  const syncDirtyState = (publicId: string, dirty: boolean) => {
    if (dirty) {
      dirtyPublicIdsRef.current.add(publicId);
    } else {
      dirtyPublicIdsRef.current.delete(publicId);
    }
    setDirtyPublicIds(Array.from(dirtyPublicIdsRef.current));
    setIsDirty(dirty);
  };

  const loadFormMapping = useCallback(async (form: FormRegistryItem) => {
    setLoadState('loading-mapping');
    setError(null);

    const cached = workingMappingsRef.current[form.publicId];
    if (cached) {
      setMapping(cloneMapping(cached));
      syncDirtyState(form.publicId, dirtyPublicIdsRef.current.has(form.publicId));
      setLoadState('ready');
      return;
    }

    try {
      const data = await fetchFormFieldMapping(form.publicId);
      const snapshot = cloneMapping(data);
      workingMappingsRef.current[form.publicId] = snapshot;
      setMapping(cloneMapping(snapshot));
      syncDirtyState(form.publicId, false);
      setLoadState('ready');
    } catch (err) {
      const logged = logLimsException(err, 'fetchFormFieldMapping', {
        publicId: form.publicId,
        formName: form.name,
      });
      setError(logged.message);
      setMapping(null);
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadForms() {
      setLoadState('loading-forms');
      setError(null);

      try {
        const registry = await fetchFormRegistryDropdown(buid);
        if (cancelled) return;

        setForms(registry);
        setSelectedPublicId(null);
        setMapping(null);
        setLoadState('ready');
      } catch (err) {
        if (cancelled) return;
        const logged = logLimsException(err, 'fetchFormRegistryDropdown', { buid });
        setError(logged.message);
        setForms([]);
        setLoadState('error');
      }
    }

    loadForms();
    return () => {
      cancelled = true;
    };
  }, [buid]);

  useEffect(() => {
    if (!selectedForm) return;
    loadFormMapping(selectedForm);
  }, [selectedForm, loadFormMapping]);

  const selectForm = (publicId: string) => {
    if (!publicId) {
      setSelectedPublicId(null);
      setMapping(null);
      setSaveMessage('');
      return;
    }
    if (publicId === selectedPublicId) return;
    setSelectedPublicId(publicId);
    setSaveMessage('');
  };

  const updateMapping = (updates: Partial<FormFieldMapping>) => {
    if (!selectedForm?.publicId || !mapping) return;

    const next = syncMappingMetadata({ ...mapping, ...updates });
    workingMappingsRef.current[selectedForm.publicId] = next;
    setMapping(next);
    syncDirtyState(selectedForm.publicId, true);
    setSaveMessage('');
  };

  const saveMapping = async () => {
    if (!selectedForm?.publicId || !mapping || !isDirty) return;

    setLoadState('saving');
    setError(null);

    try {
      const saved = await saveFormFieldMapping(mapping);
      const snapshot = cloneMapping(saved);
      workingMappingsRef.current[selectedForm.publicId] = snapshot;
      setMapping(cloneMapping(snapshot));
      syncDirtyState(selectedForm.publicId, false);
      setSaveMessage('Changes saved successfully.');
      setLoadState('ready');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      const logged = logLimsException(err, 'saveFormFieldMapping', {
        publicId: selectedForm.publicId,
        formName: selectedForm.name,
      });
      setError(logged.message);
      setLoadState('ready');
    }
  };

  const isFormDirty = (publicId: string) => dirtyPublicIds.includes(publicId);

  return {
    forms,
    selectedForm,
    selectedPublicId,
    mapping,
    loadState,
    error,
    isDirty,
    saveMessage,
    selectForm,
    updateMapping,
    saveMapping,
    isFormDirty,
    isSaving: loadState === 'saving',
  };
}
