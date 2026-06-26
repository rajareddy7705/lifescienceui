import { createModuleApi } from '@core/api/apiClient';
import type {
  ApprovalFlowGridColumn,
  ApprovalFlowListResponse,
  ApprovalFlowRecord,
} from '../types/approvalFlowTypes';

const limsApi = createModuleApi('lims');

export async function fetchApprovalFlowList(): Promise<ApprovalFlowListResponse> {
  try {
    const { data } = await limsApi.get<unknown>('/configuration/approval-flows');
    return normalizeApprovalFlowListResponse(data);
  } catch {
    return getMockApprovalFlowList();
  }
}

function normalizeApprovalFlowListResponse(raw: unknown): ApprovalFlowListResponse {
  if (Array.isArray(raw)) {
    const mock = getMockApprovalFlowList();
    const dataObject = raw.map(normalizeRecord).filter((r) => r.id);
    return dataObject.length ? { columns: mock.columns, dataObject } : mock;
  }

  if (!raw || typeof raw !== 'object') {
    return getMockApprovalFlowList();
  }

  const obj = unwrapPayload(raw as Record<string, unknown>);
  const rawColumns =
    obj.columns ?? obj.Columns ?? obj.columnList ?? obj.ColumnList ?? [];
  const rawRows =
    obj.dataObject ??
    obj.DataObject ??
    obj.data ??
    obj.Data ??
    obj.rows ??
    obj.Rows ??
    [];

  const columns = Array.isArray(rawColumns)
    ? rawColumns.map(normalizeColumn).filter((c) => c.field && c.header)
    : [];
  const dataObject = Array.isArray(rawRows)
    ? rawRows.map(normalizeRecord).filter((r) => r.id)
    : [];

  if (columns.length === 0 && dataObject.length === 0) {
    return getMockApprovalFlowList();
  }

  return { columns, dataObject };
}

function unwrapPayload(obj: Record<string, unknown>): Record<string, unknown> {
  const nested = obj.result ?? obj.Result ?? obj.data ?? obj.Data ?? obj.payload ?? obj.Payload;
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    return nested as Record<string, unknown>;
  }
  return obj;
}

function normalizeColumn(raw: unknown): ApprovalFlowGridColumn {
  const col = (raw ?? {}) as Record<string, unknown>;
  return {
    field: String(col.field ?? col.Field ?? col.key ?? col.Key ?? ''),
    header: String(col.header ?? col.Header ?? col.title ?? col.Title ?? ''),
    defaultVisible: Boolean(col.defaultVisible ?? col.DefaultVisible ?? col.visible ?? col.Visible),
    width: col.width != null ? String(col.width) : col.Width != null ? String(col.Width) : undefined,
  };
}

function normalizeRecord(raw: unknown): ApprovalFlowRecord {
  const row = (raw ?? {}) as Record<string, unknown>;
  return {
    id: String(row.id ?? row.Id ?? row.workflowId ?? row.WorkflowId ?? ''),
    workflowName: String(row.workflowName ?? row.WorkflowName ?? ''),
    module: String(row.module ?? row.Module ?? ''),
    isActive: Boolean(row.isActive ?? row.IsActive ?? row.active ?? row.Active),
    createdDate: String(row.createdDate ?? row.CreatedDate ?? ''),
    modifiedDate: String(row.modifiedDate ?? row.ModifiedDate ?? ''),
    createdBy:
      row.createdBy != null
        ? String(row.createdBy)
        : row.CreatedBy != null
          ? String(row.CreatedBy)
          : undefined,
    description:
      row.description != null
        ? String(row.description)
        : row.Description != null
          ? String(row.Description)
          : undefined,
  };
}

function getMockApprovalFlowList(): ApprovalFlowListResponse {
  return {
    columns: [
      { field: 'workflowName', header: 'Workflow Name', defaultVisible: true, width: '22%' },
      { field: 'module', header: 'Module', defaultVisible: true, width: '14%' },
      { field: 'isActive', header: 'IsActive', defaultVisible: true, width: '10%' },
      { field: 'history', header: 'History', defaultVisible: true, width: '8%' },
      { field: 'actions', header: 'Actions', defaultVisible: true, width: '10%' },
      { field: 'createdBy', header: 'Created By', defaultVisible: false, width: '14%' },
      { field: 'createdDate', header: 'Created Date', defaultVisible: false, width: '12%' },
      { field: 'modifiedDate', header: 'Modified Date', defaultVisible: false, width: '12%' },
      { field: 'description', header: 'Description', defaultVisible: false, width: '20%' },
    ],
    dataObject: [
      {
        id: '1',
        workflowName: 'Sample Release Approval',
        module: 'Samples',
        isActive: true,
        createdDate: '2026-04-10',
        modifiedDate: '2026-05-20',
        createdBy: 'Maria Jones',
        description: 'Multi-step release workflow for completed tests',
      },
      {
        id: '2',
        workflowName: 'COA Sign-off',
        module: 'Reports',
        isActive: true,
        createdDate: '2026-03-15',
        modifiedDate: '2026-05-28',
        createdBy: 'John Smith',
        description: 'Certificate of analysis approval chain',
      },
      {
        id: '3',
        workflowName: 'Deviation Review',
        module: 'Quality',
        isActive: false,
        createdDate: '2026-01-22',
        modifiedDate: '2026-04-02',
        createdBy: 'Admin',
        description: 'Investigation and CAPA approval routing',
      },
      {
        id: '4',
        workflowName: 'Instrument Calibration',
        module: 'Instruments',
        isActive: true,
        createdDate: '2026-05-01',
        modifiedDate: '2026-05-30',
        createdBy: 'Maria Jones',
        description: 'Calibration record approval before use',
      },
      {
        id: '5',
        workflowName: 'Batch Record Review',
        module: 'Manufacturing',
        isActive: false,
        createdDate: '2025-11-08',
        modifiedDate: '2026-02-14',
        createdBy: 'John Smith',
        description: 'Manufacturing batch documentation sign-off',
      },
      {
        id: '6',
        workflowName: 'Stability Study Approval',
        module: 'Stability',
        isActive: true,
        createdDate: '2026-05-12',
        modifiedDate: '2026-05-29',
        createdBy: 'Admin',
        description: 'Stability protocol and results approval',
      },
    ],
  };
}
