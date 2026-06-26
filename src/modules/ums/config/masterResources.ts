import type { GridColumn } from '@shared/types/common';
import type { ReactNode } from 'react';
import { UMS_ENDPOINTS } from '../api/umsEndpoints';

export interface MasterResourceConfig<T extends object> {
  key: string;
  title: string;
  description: string;
  icon: string;
  endpoint: string;
  entityLabel: string;
  searchFields: (keyof T)[];
  columns: GridColumn<T>[];
  readOnly?: boolean;
  appendOnly?: boolean;
  emptyHint?: string;
  /** Form name in Map Fields registry — passed to useMapFields({ pageName }). */
  mapFieldsPageName?: string;
  renderActions?: (row: T, handlers: { onEdit: () => void; onDelete: () => void }) => ReactNode;
}

export const MASTER_RESOURCES = {
  businessUnits: {
    key: 'business-units',
    title: 'Business Units',
    description: 'Organizational business units used across UMS masters and access control.',
    icon: 'bi-building',
    endpoint: UMS_ENDPOINTS.businessUnits,
    entityLabel: 'Business Unit',
    mapFieldsPageName: 'Business Unit',
    searchFields: ['name', 'code'] as const,
    columns: [
      { key: 'name', header: 'Name' },
      { key: 'code', header: 'Code' },
      { key: 'description', header: 'Description' },
    ],
  },
  departments: {
    key: 'departments',
    title: 'Departments',
    description: 'Departments within business units for employee and role organization.',
    icon: 'bi-diagram-2',
    endpoint: UMS_ENDPOINTS.departments,
    entityLabel: 'Department',
    mapFieldsPageName: 'Department',
    searchFields: ['name', 'code', 'buName'] as const,
    columns: [
      { key: 'name', header: 'Department' },
      { key: 'code', header: 'Code' },
      { key: 'buName', header: 'Business Unit' },
    ],
  },
  designations: {
    key: 'designations',
    title: 'Designations',
    description: 'Job titles and designations linked to departments.',
    icon: 'bi-person-badge',
    endpoint: UMS_ENDPOINTS.designations,
    entityLabel: 'Designation',
    mapFieldsPageName: 'Designation',
    searchFields: ['name', 'code', 'departmentName'] as const,
    columns: [
      { key: 'name', header: 'Designation' },
      { key: 'code', header: 'Code' },
      { key: 'departmentName', header: 'Department' },
    ],
  },
  modules: {
    key: 'modules',
    title: 'Modules',
    description: 'Application modules that group features for role-based access.',
    icon: 'bi-grid-3x3-gap',
    endpoint: UMS_ENDPOINTS.modules,
    entityLabel: 'Module',
    mapFieldsPageName: 'Module',
    searchFields: ['name', 'code'] as const,
    columns: [
      { key: 'name', header: 'Module' },
      { key: 'code', header: 'Code' },
      { key: 'description', header: 'Description' },
    ],
  },
  features: {
    key: 'features',
    title: 'Features',
    description: 'Granular features assigned to roles through role-feature mapping.',
    icon: 'bi-puzzle',
    endpoint: UMS_ENDPOINTS.features,
    entityLabel: 'Feature',
    mapFieldsPageName: 'Feature',
    searchFields: ['name', 'code', 'moduleName'] as const,
    columns: [
      { key: 'name', header: 'Feature' },
      { key: 'code', header: 'Code' },
      { key: 'moduleName', header: 'Module' },
    ],
  },
  roles: {
    key: 'roles',
    title: 'Roles',
    description: 'Security roles that bundle permissions for employees and departments.',
    icon: 'bi-shield-lock',
    endpoint: UMS_ENDPOINTS.roles,
    entityLabel: 'Role',
    mapFieldsPageName: 'Role',
    searchFields: ['name', 'code'] as const,
    columns: [
      { key: 'name', header: 'Role' },
      { key: 'code', header: 'Code' },
      { key: 'description', header: 'Description' },
    ],
  },
  roleFeatures: {
    key: 'role-features',
    title: 'Role Feature Mapping',
    description: 'Map features to roles for permission control.',
    icon: 'bi-link-45deg',
    endpoint: UMS_ENDPOINTS.roleFeatures,
    entityLabel: 'Mapping',
    mapFieldsPageName: 'Role Feature',
    searchFields: ['roleName', 'featureName'] as const,
    columns: [
      { key: 'roleName', header: 'Role' },
      { key: 'featureName', header: 'Feature' },
    ],
  },
  employeeRoles: {
    key: 'employee-roles',
    title: 'Employee Roles',
    description: 'Assign roles directly to employees for system access.',
    icon: 'bi-person-check',
    endpoint: UMS_ENDPOINTS.employeeRoles,
    entityLabel: 'Employee Role',
    mapFieldsPageName: 'Employee Role',
    searchFields: ['employeeName', 'roleName'] as const,
    columns: [
      { key: 'employeeName', header: 'Employee' },
      { key: 'roleName', header: 'Role' },
    ],
  },
  departmentRoles: {
    key: 'department-roles',
    title: 'Department Roles',
    description: 'Default roles applied to all employees in a department.',
    icon: 'bi-building-check',
    endpoint: UMS_ENDPOINTS.departmentRoles,
    entityLabel: 'Department Role',
    mapFieldsPageName: 'Department Role',
    searchFields: ['departmentName', 'roleName'] as const,
    columns: [
      { key: 'departmentName', header: 'Department' },
      { key: 'roleName', header: 'Role' },
    ],
  },
  employeeTransfers: {
    key: 'employee-transfers',
    title: 'Employee Transfers',
    description: 'Track employee movement between departments.',
    icon: 'bi-arrow-left-right',
    endpoint: UMS_ENDPOINTS.employeeTransfers,
    entityLabel: 'Transfer',
    mapFieldsPageName: 'Employee Transfer',
    searchFields: ['employeeName', 'fromDepartmentName', 'toDepartmentName'] as const,
    columns: [
      { key: 'employeeName', header: 'Employee' },
      { key: 'fromDepartmentName', header: 'From' },
      { key: 'toDepartmentName', header: 'To' },
      { key: 'transferDate', header: 'Date' },
    ],
  },
  auditTrails: {
    key: 'audit-trails',
    title: 'Audit Trails',
    description: 'Append-only log of system changes for compliance and traceability.',
    icon: 'bi-journal-text',
    endpoint: UMS_ENDPOINTS.auditTrails,
    entityLabel: 'Audit Entry',
    readOnly: true,
    appendOnly: true,
    searchFields: ['entityType', 'action', 'performedBy'] as const,
    columns: [
      { key: 'entityType', header: 'Entity' },
      { key: 'action', header: 'Action' },
      { key: 'performedBy', header: 'Performed By' },
      { key: 'performedAt', header: 'When' },
    ],
    emptyHint: 'Audit entries appear here as users make changes in UMS.',
  },
  approvalHistories: {
    key: 'approval-histories',
    title: 'Approval Histories',
    description: 'Workflow approval records for governed UMS entities.',
    icon: 'bi-check2-square',
    endpoint: UMS_ENDPOINTS.approvalHistories,
    entityLabel: 'Approval',
    mapFieldsPageName: 'Approval History',
    searchFields: ['entityType', 'approvalStatus'] as const,
    columns: [
      { key: 'entityType', header: 'Entity' },
      { key: 'approvalStatus', header: 'Status' },
      { key: 'approvedBy', header: 'Approver' },
      { key: 'approvedAt', header: 'Date' },
    ],
  },
  electronicSignatures: {
    key: 'electronic-signatures',
    title: 'Electronic Signatures',
    description: '21 CFR Part 11 style electronic signature records.',
    icon: 'bi-pen',
    endpoint: UMS_ENDPOINTS.electronicSignatures,
    entityLabel: 'Signature',
    readOnly: true,
    searchFields: ['entityType', 'signedBy'] as const,
    columns: [
      { key: 'entityType', header: 'Entity' },
      { key: 'signedBy', header: 'Signed By' },
      { key: 'signedAt', header: 'Signed At' },
      { key: 'meaning', header: 'Meaning' },
    ],
  },
} as const;

export type MasterResourceKey = keyof typeof MASTER_RESOURCES;

export const MASTER_FETCHERS: Record<MasterResourceKey, () => Promise<object[]>> = {
  businessUnits: () => import('../api/umsApi').then((m) => m.fetchBusinessUnits()),
  departments: () => import('../api/umsApi').then((m) => m.fetchDepartments()),
  designations: () => import('../api/umsApi').then((m) => m.fetchDesignations()),
  modules: () => import('../api/umsApi').then((m) => m.fetchModules()),
  features: () => import('../api/umsApi').then((m) => m.fetchFeatures()),
  roles: () => import('../api/umsApi').then((m) => m.fetchRoles()),
  roleFeatures: () => import('../api/umsApi').then((m) => m.fetchRoleFeatures()),
  employeeRoles: () => import('../api/umsApi').then((m) => m.fetchEmployeeRoles()),
  departmentRoles: () => import('../api/umsApi').then((m) => m.fetchDepartmentRoles()),
  employeeTransfers: () => import('../api/umsApi').then((m) => m.fetchEmployeeTransfers()),
  auditTrails: () => import('../api/umsApi').then((m) => m.fetchAuditTrails()),
  approvalHistories: () => import('../api/umsApi').then((m) => m.fetchApprovalHistories()),
  electronicSignatures: () => import('../api/umsApi').then((m) => m.fetchElectronicSignatures()),
};
