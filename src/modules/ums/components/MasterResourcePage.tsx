import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { DEFAULT_BUID } from '@core/api/apiConfig';
import { DataGrid, Pagination, SearchBox } from '@shared/components';
import type { GridColumn } from '@shared/types/common';
import { createMasterRecord } from '../api/umsApi';
import ActiveStatusBadge from './ActiveStatusBadge';
import ApprovalStatusBadge from './ApprovalStatusBadge';
import DynamicEntityFormDrawer from './DynamicEntityFormDrawer';
import UmsPageHeader from './UmsPageHeader';
import {
  MASTER_FETCHERS,
  MASTER_RESOURCES,
  type MasterResourceKey,
} from '../config/masterResources';
import type { UmsPageDefinition } from '../config/umsPages';
import { useMapFields } from '../hooks/useMapFields';
import {
  buildMapFieldsSavePayload,
  matchesSearchTerm,
  resolveRowValue,
} from '../utils/formFieldUtils';

interface MasterResourcePageProps {
  resourceKey: MasterResourceKey;
  pageOverride?: Pick<
    UmsPageDefinition,
    'title' | 'description' | 'icon' | 'entityLabel'
  > & { mapFieldsPageName?: string };
}

type RowWithMeta = {
  publicId?: string;
  isActive?: boolean;
  approvalStatus?: string;
  [key: string]: unknown;
};

export default function MasterResourcePage({ resourceKey, pageOverride }: MasterResourcePageProps) {
  const config = MASTER_RESOURCES[resourceKey];
  const title = pageOverride?.title ?? config.title;
  const description = pageOverride?.description ?? config.description;
  const icon = pageOverride?.icon ?? config.icon;
  const entityLabel = pageOverride?.entityLabel ?? config.entityLabel;
  const isReadOnly = 'readOnly' in config && config.readOnly === true;

  const mapFieldsPageName =
    pageOverride?.mapFieldsPageName ??
    ('mapFieldsPageName' in config ? config.mapFieldsPageName : undefined) ??
    title;

  const usesMapFields = !isReadOnly && Boolean(mapFieldsPageName);

  const {
    mapping,
    staticFormFields,
    dynamicFormFields,
    formFields,
    gridColumns: mapFieldColumns,
    searchableFieldKeys,
    dynamicValuesFieldKey,
    isLoading: isLoadingMapping,
    error: mappingError,
    reload: reloadMapping,
  } = useMapFields({
    buid: DEFAULT_BUID,
    pageName: mapFieldsPageName,
    enabled: usesMapFields,
  });

  const [rows, setRows] = useState<RowWithMeta[]>([]);
  const [search, setSearch] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const pageSize = 10;

  const dynamicFieldKeys = useMemo(
    () => dynamicFormFields.map((field) => field.fieldKey),
    [dynamicFormFields],
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = (await MASTER_FETCHERS[resourceKey]()) as RowWithMeta[];
      setRows(data);
    } catch {
      setError(`Unable to load ${title.toLowerCase()}. Ensure LifeScience.API is running.`);
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  }, [resourceKey, title]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const searchableKeys = useMemo(() => {
    if (usesMapFields && searchableFieldKeys.length > 0) return searchableFieldKeys;
    return config.searchFields.map(String);
  }, [usesMapFields, searchableFieldKeys, config.searchFields]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (!includeInactive && row.isActive === false) return false;
      if (usesMapFields) {
        return matchesSearchTerm(
          row,
          term,
          searchableKeys,
          dynamicValuesFieldKey,
          dynamicFieldKeys,
        );
      }
      if (!term) return true;
      return searchableKeys.some((fieldKey) =>
        String(resolveRowValue(row, fieldKey))
          .toLowerCase()
          .includes(term),
      );
    });
  }, [
    rows,
    search,
    includeInactive,
    searchableKeys,
    usesMapFields,
    dynamicValuesFieldKey,
    dynamicFieldKeys,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const emptyHint = 'emptyHint' in config ? config.emptyHint : undefined;
  const isPageLoading = isLoading || (usesMapFields && isLoadingMapping);

  const staticColumns = config.columns as unknown as GridColumn<RowWithMeta>[];

  const dataColumns: GridColumn<RowWithMeta>[] =
    usesMapFields && mapFieldColumns.length > 0 ? mapFieldColumns : staticColumns;

  const columns: GridColumn<RowWithMeta>[] = [
    ...dataColumns,
    ...(!usesMapFields || mapFieldColumns.length === 0
      ? [
          {
            key: 'status',
            header: 'Status',
            width: '120px',
            render: (row: RowWithMeta) => (
              <div className="d-flex flex-column gap-1">
                <ActiveStatusBadge isActive={row.isActive} />
                {row.approvalStatus && (
                  <ApprovalStatusBadge status={row.approvalStatus as string} />
                )}
              </div>
            ),
          },
        ]
      : []),
    {
      key: 'publicId',
      header: 'Public ID',
      width: '140px',
      render: (row) =>
        row.publicId ? (
          <code className="ums-public-id" title={row.publicId}>
            {row.publicId.slice(0, 8)}…
          </code>
        ) : (
          '—'
        ),
    },
  ];

  const handleCreate = async (values: Record<string, unknown>) => {
    setIsSaving(true);
    try {
      const payload = usesMapFields
        ? buildMapFieldsSavePayload(
            values,
            staticFormFields,
            dynamicFormFields,
            dynamicValuesFieldKey,
          )
        : values;
      await createMasterRecord(config.endpoint, payload);
      setDrawerOpen(false);
      await loadData();
    } finally {
      setIsSaving(false);
    }
  };

  const canAdd = !isReadOnly && (!usesMapFields || (mapping && formFields.length > 0));

  return (
    <div>
      <UmsPageHeader
        title={title}
        description={description}
        icon={icon}
        actions={
          !isReadOnly ? (
            <Button
              variant="primary"
              onClick={() => setDrawerOpen(true)}
              disabled={!canAdd || isPageLoading}
              title={
                usesMapFields && !mapping
                  ? 'Load Map Fields configuration first'
                  : undefined
              }
            >
              <i className="bi bi-plus-lg me-1" />
              Add {entityLabel}
            </Button>
          ) : undefined
        }
      />

      {usesMapFields && mapping && (
        <div className="ums-info-banner mb-3">
          <i className="bi bi-input-cursor-text me-2" />
          Grid columns, standard fields, and dynamic fields are loaded from Map Fields for{' '}
          <strong>{mapping.metadata.formName}</strong>.
          {dynamicFormFields.length > 0 && (
            <span className="ms-1">
              Dynamic values save to{' '}
              <code>{dynamicValuesFieldKey ?? 'dynamic_values'}</code> as JSON.
            </span>
          )}
        </div>
      )}

      {(error || mappingError) && (
        <Alert variant="warning" className="py-2 d-flex align-items-center gap-2 mb-3">
          <i className="bi bi-exclamation-triangle-fill" />
          <span className="flex-grow-1">{error ?? mappingError}</span>
          <Button
            variant="link"
            size="sm"
            className="p-0"
            onClick={() => {
              void loadData();
              if (usesMapFields) void reloadMapping();
            }}
          >
            Retry
          </Button>
        </Alert>
      )}

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <div className="ums-toolbar mb-3">
            <SearchBox
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder={`Search ${title.toLowerCase()}...`}
            />
            {!isReadOnly && (
              <Form.Check
                type="switch"
                id={`${resourceKey}-inactive`}
                label="Include inactive"
                checked={includeInactive}
                onChange={(e) => {
                  setIncludeInactive(e.target.checked);
                  setPage(1);
                }}
                className="ums-include-inactive"
              />
            )}
            <Button variant="outline-secondary" size="sm" onClick={() => void loadData()}>
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </Button>
          </div>

          <DataGrid<RowWithMeta>
            data={paged}
            columns={columns}
            keyField="publicId"
            isLoading={isPageLoading}
            emptyMessage={
              emptyHint ?? `No ${title.toLowerCase()} found. Add one to get started.`
            }
          />

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </Card.Body>
      </Card>

      <DynamicEntityFormDrawer
        show={drawerOpen}
        title={`Add ${entityLabel}`}
        staticFields={staticFormFields}
        dynamicFields={dynamicFormFields}
        onHide={() => setDrawerOpen(false)}
        onSave={handleCreate}
        isSaving={isSaving}
      />
    </div>
  );
}
