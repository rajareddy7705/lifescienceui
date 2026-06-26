import type {
  Department,
  Employee,
  Role,
  SampleType,
  Workflow,
  WorkflowLevel,
  WorkflowNameOption,
} from '../types/workflowTypes';

export const MOCK_WORKFLOW_NAMES: WorkflowNameOption[] = [
  { id: 1, name: 'Chemical Type' },
  { id: 2, name: 'Sample Worksheet Approval' },
  { id: 3, name: 'Chemical Name Approval' },
  { id: 4, name: 'Chemical Registration Approval' },
  { id: 5, name: 'Batch Record Approval' },
  { id: 6, name: 'COA Release Approval' },
  { id: 7, name: 'Deviation Approval' },
  { id: 8, name: 'Stability Study Approval' },
];

export const MOCK_SAMPLE_TYPES: SampleType[] = [
  { id: 1, name: 'Raw Material' },
  { id: 2, name: 'Finished Product' },
  { id: 3, name: 'In-Process Sample' },
  { id: 4, name: 'Stability Sample' },
  { id: 5, name: 'Environmental Monitoring' },
];

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 1, name: 'Quality Control' },
  { id: 2, name: 'Quality Assurance' },
  { id: 3, name: 'Microbiology' },
  { id: 4, name: 'Production' },
  { id: 5, name: 'Regulatory Affairs' },
];

export const MOCK_ROLES: Role[] = [
  { id: 1, name: 'Analyst', departmentId: 1 },
  { id: 2, name: 'Senior Analyst', departmentId: 1 },
  { id: 3, name: 'QA Reviewer', departmentId: 2 },
  { id: 4, name: 'QA Manager', departmentId: 2 },
  { id: 5, name: 'Microbiologist', departmentId: 3 },
  { id: 6, name: 'Production Supervisor', departmentId: 4 },
  { id: 7, name: 'Regulatory Specialist', departmentId: 5 },
];

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 101, name: 'Maria Jones', departmentId: 1, roleId: 2 },
  { id: 102, name: 'John Smith', departmentId: 1, roleId: 1 },
  { id: 103, name: 'Priya Sharma', departmentId: 2, roleId: 3 },
  { id: 104, name: 'David Chen', departmentId: 2, roleId: 4 },
  { id: 105, name: 'Emily Brown', departmentId: 3, roleId: 5 },
  { id: 106, name: 'Robert Wilson', departmentId: 4, roleId: 6 },
  { id: 107, name: 'Sarah Davis', departmentId: 5, roleId: 7 },
  { id: 108, name: 'Michael Lee', departmentId: 1, roleId: 1 },
];

function createInitiatorLevel(): WorkflowLevel {
  return {
    Level: 1,
    LevelName: 'Initiator',
    ApprovalType: 'Anyone',
    OnRevertLevel: null,
    OnRejectLevel: null,
    OnApproveLevel: 2,
    ApproverMappings: [],
    ApproveBtnVisibility: true,
    RevertBtnVisibility: false,
    RejectBtnVisibility: false,
    isNew: false,
  };
}

const MOCK_WORKFLOW_LEVELS_SAMPLE: WorkflowLevel[] = [
  createInitiatorLevel(),
  {
    Level: 2,
    LevelName: 'QC Review',
    ApprovalType: 'Anyone',
    OnRevertLevel: 1,
    OnRejectLevel: null,
    OnApproveLevel: 3,
    ApproverMappings: [
      {
        DepartmentId: 1,
        DepartmentName: 'Quality Control',
        RoleId: 2,
        RoleName: 'Senior Analyst',
        EmployeeId: 101,
        EmployeeName: 'Maria Jones',
      },
    ],
    ApproveBtnVisibility: true,
    RevertBtnVisibility: true,
    RejectBtnVisibility: true,
    isNew: false,
  },
  {
    Level: 3,
    LevelName: 'QA Approval',
    ApprovalType: 'Everyone',
    OnRevertLevel: 2,
    OnRejectLevel: null,
    OnApproveLevel: null,
    ApproverMappings: [
      {
        DepartmentId: 2,
        DepartmentName: 'Quality Assurance',
        RoleId: 3,
        RoleName: 'QA Reviewer',
        EmployeeId: 103,
        EmployeeName: 'Priya Sharma',
      },
      {
        DepartmentId: 2,
        DepartmentName: 'Quality Assurance',
        RoleId: 4,
        RoleName: 'QA Manager',
        EmployeeId: 104,
        EmployeeName: 'David Chen',
      },
    ],
    ApproveBtnVisibility: true,
    RevertBtnVisibility: true,
    RejectBtnVisibility: false,
    isNew: false,
  },
];

export function getMockWorkflows(): Workflow[] {
  return [
    {
      id: 'wf-1',
      workflowName: 'Sample Worksheet Approval',
      workflowNameId: 2,
      sampleType: 'Finished Product',
      sampleTypeId: 2,
      isActive: true,
      levels: MOCK_WORKFLOW_LEVELS_SAMPLE,
      createdBy: 1,
      modifiedBy: 1,
      buid: 1,
    },
    {
      id: 'wf-2',
      workflowName: 'Chemical Type',
      workflowNameId: 1,
      sampleType: 'Raw Material',
      sampleTypeId: 1,
      isActive: true,
      levels: [createInitiatorLevel(), { ...MOCK_WORKFLOW_LEVELS_SAMPLE[1], Level: 2 }],
      createdBy: 1,
      modifiedBy: 1,
      buid: 1,
    },
    {
      id: 'wf-3',
      workflowName: 'Chemical Registration Approval',
      workflowNameId: 4,
      sampleType: 'Stability Sample',
      sampleTypeId: 4,
      isActive: false,
      levels: [createInitiatorLevel()],
      createdBy: 1,
      modifiedBy: 1,
      buid: 1,
    },
    {
      id: 'wf-4',
      workflowName: 'Chemical Name Approval',
      workflowNameId: 3,
      sampleType: 'Environmental Monitoring',
      sampleTypeId: 5,
      isActive: true,
      levels: [createInitiatorLevel(), { ...MOCK_WORKFLOW_LEVELS_SAMPLE[1], Level: 2, LevelName: 'Micro Review' }],
      createdBy: 1,
      modifiedBy: 1,
      buid: 1,
    },
  ];
}

export function getWorkflowNames(): WorkflowNameOption[] {
  return MOCK_WORKFLOW_NAMES;
}

export function getWorkflowNameById(id: number | null): string {
  if (id == null) return '';
  return MOCK_WORKFLOW_NAMES.find((wf) => wf.id === id)?.name ?? '';
}

export function getSampleTypes(): SampleType[] {
  return MOCK_SAMPLE_TYPES;
}

export function getDepartments(): Department[] {
  return MOCK_DEPARTMENTS;
}

export function getRoles(): Role[] {
  return MOCK_ROLES;
}

export function getEmployees(): Employee[] {
  return MOCK_EMPLOYEES;
}

export function getRolesByDepartment(departmentId: number): Role[] {
  return MOCK_ROLES.filter((role) => role.departmentId === departmentId);
}

export function getEmployeesByDepartmentAndRole(
  departmentId: number,
  roleId: number,
): Employee[] {
  return MOCK_EMPLOYEES.filter(
    (emp) => emp.departmentId === departmentId && emp.roleId === roleId,
  );
}

export function getSampleTypeName(id: number | null): string {
  if (id == null) return '';
  return MOCK_SAMPLE_TYPES.find((st) => st.id === id)?.name ?? '';
}

export { createInitiatorLevel };
