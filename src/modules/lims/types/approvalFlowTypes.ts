export interface ApprovalFlowGridColumn {
  field: string;
  header: string;
  defaultVisible?: boolean;
  width?: string;
}

export interface ApprovalFlowRecord {
  id: string;
  workflowName: string;
  module: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  createdBy?: string;
  description?: string;
}

export interface ApprovalFlowListResponse {
  columns: ApprovalFlowGridColumn[];
  dataObject: ApprovalFlowRecord[];
}

export type ActiveFilter = 'all' | 'active' | 'inactive';
