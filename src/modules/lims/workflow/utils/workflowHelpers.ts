import type {
  ApproverMapping,
  ApproverRowDraft,
  NewWorkflowForm,
  Workflow,
  WorkflowConfigJsonItem,
  WorkflowLevel,
  WorkflowPayload,
} from '../types/workflowTypes';
import {
  createInitiatorLevel,
  getDepartments,
  getEmployees,
  getRoles,
  getSampleTypeName,
  getWorkflowNameById,
} from '../mock/workflowMockData';

export function generateWorkflowId(): string {
  return `wf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateRowId(): string {
  return `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createWorkflowFromForm(form: NewWorkflowForm): Workflow {
  return {
    id: generateWorkflowId(),
    workflowName: form.workflowName || getWorkflowNameById(form.workflowNameId),
    workflowNameId: form.workflowNameId,
    sampleType: getSampleTypeName(form.sampleTypeId),
    sampleTypeId: form.sampleTypeId,
    isActive: form.isActive,
    levels: [createInitiatorLevel()],
    createdBy: 1,
    modifiedBy: 1,
    buid: 1,
  };
}

export function getNextLevelNumber(levels: WorkflowLevel[]): number {
  if (levels.length === 0) return 1;
  return Math.max(...levels.map((l) => l.Level)) + 1;
}

export function getLevelRoutingLabel(
  levels: WorkflowLevel[],
  targetLevel: number | null,
): string {
  if (targetLevel == null) return 'None / Final';
  const level = levels.find((l) => l.Level === targetLevel);
  if (!level) return 'None / Final';
  return `${level.LevelName} L${level.Level}`;
}

export function getEmployeeInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function approverRowsToMappings(rows: ApproverRowDraft[]): ApproverMapping[] {
  const departments = getDepartments();
  const roles = getRoles();
  const employees = getEmployees();
  const mappings: ApproverMapping[] = [];

  rows.forEach((row) => {
    const dept = departments.find((d) => d.id === row.departmentId);
    const role = roles.find((r) => r.id === row.roleId);
    row.employeeIds.forEach((empId) => {
      const emp = employees.find((e) => e.id === empId);
      if (!dept || !role || !emp) return;
      mappings.push({
        DepartmentId: dept.id,
        DepartmentName: dept.name,
        RoleId: role.id,
        RoleName: role.name,
        EmployeeId: emp.id,
        EmployeeName: emp.name,
      });
    });
  });

  return mappings;
}

export function mappingsToApproverRows(mappings: ApproverMapping[]): ApproverRowDraft[] {
  const grouped = new Map<string, ApproverRowDraft>();

  mappings.forEach((mapping) => {
    const key = `${mapping.DepartmentId}-${mapping.RoleId}`;
    const existing = grouped.get(key);
    if (existing) {
      existing.employeeIds.push(mapping.EmployeeId);
      return;
    }
    grouped.set(key, {
      id: generateRowId(),
      departmentId: mapping.DepartmentId,
      roleId: mapping.RoleId,
      employeeIds: [mapping.EmployeeId],
    });
  });

  return Array.from(grouped.values());
}

export function buildWorkflowPayload(workflow: Workflow): WorkflowPayload {
  const configItems: WorkflowConfigJsonItem[] = workflow.levels.map((level) => ({
    level: level.Level,
    name: level.LevelName,
    type: level.ApprovalType,
    onrevertlevel: level.OnRevertLevel,
    onrejectlevel: level.OnRejectLevel,
    onapprovelevel: level.OnApproveLevel,
    list: level.ApproverMappings.map((m) => m.EmployeeId),
    approvalRolelist: level.ApproverMappings.map((m) => ({
      deptid: m.DepartmentId,
      roleid: m.RoleId,
    })),
  }));

  return {
    WorkflowLevels: workflow.levels,
    DocumentType: workflow.sampleType,
    WorkflowConfigJson: JSON.stringify(configItems),
    CreatedBy: workflow.createdBy,
    ModifiedBy: workflow.modifiedBy,
    IsActive: workflow.isActive,
    BUID: workflow.buid,
  };
}

export function renumberLevels(levels: WorkflowLevel[]): WorkflowLevel[] {
  return levels
    .sort((a, b) => a.Level - b.Level)
    .map((level, index) => ({
      ...level,
      Level: index + 1,
    }));
}

export function remapRoutingAfterDelete(
  levels: WorkflowLevel[],
  deletedLevel: number,
): WorkflowLevel[] {
  return levels.map((level) => ({
    ...level,
    OnApproveLevel:
      level.OnApproveLevel === deletedLevel
        ? null
        : level.OnApproveLevel != null && level.OnApproveLevel > deletedLevel
          ? level.OnApproveLevel - 1
          : level.OnApproveLevel,
    OnRevertLevel:
      level.OnRevertLevel === deletedLevel
        ? null
        : level.OnRevertLevel != null && level.OnRevertLevel > deletedLevel
          ? level.OnRevertLevel - 1
          : level.OnRevertLevel,
    OnRejectLevel:
      level.OnRejectLevel === deletedLevel
        ? null
        : level.OnRejectLevel != null && level.OnRejectLevel > deletedLevel
          ? level.OnRejectLevel - 1
          : level.OnRejectLevel,
  }));
}
