export type ApprovalType = 'Anyone' | 'Everyone';

export interface ApproverMapping {
  DepartmentId: number;
  DepartmentName: string;
  RoleId: number;
  RoleName: string;
  EmployeeId: number;
  EmployeeName: string;
}

export interface WorkflowLevel {
  Level: number;
  LevelName: string;
  ApprovalType: ApprovalType;
  OnRevertLevel: number | null;
  OnRejectLevel: number | null;
  OnApproveLevel: number | null;
  ApproverMappings: ApproverMapping[];
  ApproveBtnVisibility: boolean;
  RevertBtnVisibility: boolean;
  RejectBtnVisibility: boolean;
  isNew: boolean;
}

export interface WorkflowConfigJsonItem {
  level: number;
  name: string;
  type: string;
  onrevertlevel: number | null;
  onrejectlevel: number | null;
  onapprovelevel: number | null;
  list: number[];
  approvalRolelist: { deptid: number; roleid: number }[];
}

export interface WorkflowPayload {
  WorkflowLevels: WorkflowLevel[];
  DocumentType: string;
  WorkflowConfigJson: string;
  CreatedBy: number;
  ModifiedBy: number;
  IsActive: boolean;
  BUID: number;
}

export interface Workflow {
  id: string;
  workflowName: string;
  workflowNameId: number | null;
  sampleType: string;
  sampleTypeId: number | null;
  isActive: boolean;
  levels: WorkflowLevel[];
  createdBy: number;
  modifiedBy: number;
  buid: number;
}

export interface Department {
  id: number;
  name: string;
}

export interface Role {
  id: number;
  name: string;
  departmentId: number;
}

export interface Employee {
  id: number;
  name: string;
  departmentId: number;
  roleId: number;
}

export interface SampleType {
  id: number;
  name: string;
}

export interface WorkflowNameOption {
  id: number;
  name: string;
}

export interface ApproverRowDraft {
  id: string;
  departmentId: number;
  roleId: number;
  employeeIds: number[];
}

export interface NewWorkflowForm {
  workflowNameId: number;
  workflowName: string;
  sampleTypeId: number | null;
  isActive: boolean;
}

export interface LevelFormDraft {
  levelNumber: number;
  levelName: string;
  approvalType: ApprovalType;
  onApproveLevel: number | null;
  onRevertLevel: number | null;
  onRejectLevel: number | null;
  approverRows: ApproverRowDraft[];
}
