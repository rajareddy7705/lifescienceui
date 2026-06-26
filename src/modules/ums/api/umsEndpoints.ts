/**
 * UMS API paths (relative to /api/ums).
 * All single-resource routes use {publicId:guid} — never numeric id in URLs.
 */
export const UMS_ENDPOINTS = {
  userAccounts: '/user-accounts',
  businessUnits: '/business-units',
  departments: '/departments',
  designations: '/designations',
  modules: '/modules',
  features: '/features',
  roles: '/roles',
  employees: '/employees',
  employeeRoles: '/employee-roles',
  roleFeatures: '/role-features',
  departmentRoles: '/department-roles',
  employeeTransfers: '/employee-transfers',
  auditTrails: '/audit-trails',
  approvalHistories: '/approval-histories',
  electronicSignatures: '/electronic-signatures',

  byPublicId: (resource: string, publicId: string) => `${resource}/${publicId}`,
} as const;
