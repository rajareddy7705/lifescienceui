import { createModuleApi } from '@core/api/apiClient';
import { unwrapListData, unwrapObjectData } from '@core/api/apiTypes';
import type {
  ApprovalHistory,
  AuditTrail,
  BusinessUnit,
  Department,
  Designation,
  DropdownOption,
  ElectronicSignature,
  Employee,
  EmployeeRole,
  EmployeeTransfer,
  Feature,
  Role,
  RoleFeature,
  DepartmentRole,
  UmsModule,
  UserAccount,
} from '../types/umsTypes';
import { UMS_ENDPOINTS } from './umsEndpoints';

const umsApi = createModuleApi('ums');

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function toStringValue(value: unknown, fallback = ''): string {
  return value == null ? fallback : String(value);
}

function normalizePublicId(raw: unknown): string {
  const row = asRecord(raw);
  if (!row) return '';
  return toStringValue(row.publicId ?? row.PublicId);
}

function normalizeDropdownOption(raw: unknown, labelKeys: string[]): DropdownOption | null {
  const row = asRecord(raw);
  if (!row) return null;
  const publicId = normalizePublicId(row);
  if (!publicId) return null;

  const label =
    labelKeys.map((key) => toStringValue(row[key])).find(Boolean) ||
    toStringValue(row.name ?? row.Name ?? row.code ?? row.Code);

  return { publicId, label };
}

async function fetchList<T>(endpoint: string): Promise<T[]> {
  const { data } = await umsApi.get<unknown>(endpoint);
  return unwrapListData<T>(data);
}

async function fetchByPublicId<T>(endpoint: string, publicId: string): Promise<T | null> {
  const { data } = await umsApi.get<unknown>(UMS_ENDPOINTS.byPublicId(endpoint, publicId));
  return unwrapObjectData<T>(data);
}

async function createResource<T>(endpoint: string, payload: unknown): Promise<T | null> {
  const { data } = await umsApi.post<unknown>(endpoint, payload);
  return unwrapObjectData<T>(data);
}

async function updateResource<T>(
  endpoint: string,
  publicId: string,
  payload: unknown,
): Promise<T | null> {
  const { data } = await umsApi.put<unknown>(
    UMS_ENDPOINTS.byPublicId(endpoint, publicId),
    payload,
  );
  return unwrapObjectData<T>(data);
}

async function deleteResource(endpoint: string, publicId: string): Promise<void> {
  await umsApi.delete(UMS_ENDPOINTS.byPublicId(endpoint, publicId));
}

async function fetchDropdownOptions(
  endpoint: string,
  labelKeys: string[],
): Promise<DropdownOption[]> {
  try {
    const list = await fetchList<unknown>(endpoint);
    return list
      .map((item) => normalizeDropdownOption(item, labelKeys))
      .filter((item): item is DropdownOption => item !== null);
  } catch {
    return [];
  }
}

export async function fetchBusinessUnits(): Promise<BusinessUnit[]> {
  return fetchList<BusinessUnit>(UMS_ENDPOINTS.businessUnits);
}

export async function fetchDepartments(): Promise<Department[]> {
  return fetchList<Department>(UMS_ENDPOINTS.departments);
}

export async function fetchDesignations(): Promise<Designation[]> {
  return fetchList<Designation>(UMS_ENDPOINTS.designations);
}

export async function fetchModules(): Promise<UmsModule[]> {
  return fetchList<UmsModule>(UMS_ENDPOINTS.modules);
}

export async function fetchFeatures(): Promise<Feature[]> {
  return fetchList<Feature>(UMS_ENDPOINTS.features);
}

export async function fetchRoles(): Promise<Role[]> {
  return fetchList<Role>(UMS_ENDPOINTS.roles);
}

export async function fetchUserAccounts(): Promise<UserAccount[]> {
  return fetchList<UserAccount>(UMS_ENDPOINTS.userAccounts);
}

export async function fetchEmployees(): Promise<Employee[]> {
  return fetchList<Employee>(UMS_ENDPOINTS.employees);
}

export async function fetchEmployeeRoles(): Promise<EmployeeRole[]> {
  return fetchList<EmployeeRole>(UMS_ENDPOINTS.employeeRoles);
}

export async function fetchRoleFeatures(): Promise<RoleFeature[]> {
  return fetchList<RoleFeature>(UMS_ENDPOINTS.roleFeatures);
}

export async function fetchDepartmentRoles(): Promise<DepartmentRole[]> {
  return fetchList<DepartmentRole>(UMS_ENDPOINTS.departmentRoles);
}

export async function fetchEmployeeTransfers(): Promise<EmployeeTransfer[]> {
  return fetchList<EmployeeTransfer>(UMS_ENDPOINTS.employeeTransfers);
}

export async function fetchAuditTrails(): Promise<AuditTrail[]> {
  return fetchList<AuditTrail>(UMS_ENDPOINTS.auditTrails);
}

export async function fetchApprovalHistories(): Promise<ApprovalHistory[]> {
  return fetchList<ApprovalHistory>(UMS_ENDPOINTS.approvalHistories);
}

export async function fetchElectronicSignatures(): Promise<ElectronicSignature[]> {
  return fetchList<ElectronicSignature>(UMS_ENDPOINTS.electronicSignatures);
}

export async function fetchBusinessUnitDropdown(): Promise<DropdownOption[]> {
  return fetchDropdownOptions(UMS_ENDPOINTS.businessUnits, ['name', 'Name', 'code', 'Code']);
}

export async function fetchDepartmentDropdown(): Promise<DropdownOption[]> {
  return fetchDropdownOptions(UMS_ENDPOINTS.departments, ['name', 'Name', 'code', 'Code']);
}

export async function fetchDesignationDropdown(): Promise<DropdownOption[]> {
  return fetchDropdownOptions(UMS_ENDPOINTS.designations, ['name', 'Name', 'code', 'Code']);
}

export async function fetchRoleDropdown(): Promise<DropdownOption[]> {
  return fetchDropdownOptions(UMS_ENDPOINTS.roles, ['name', 'Name', 'code', 'Code']);
}

export async function fetchUserAccountDropdown(): Promise<DropdownOption[]> {
  return fetchDropdownOptions(UMS_ENDPOINTS.userAccounts, [
    'userId',
    'UserId',
    'email',
    'Email',
  ]);
}

export async function fetchFeatureDropdown(): Promise<DropdownOption[]> {
  return fetchDropdownOptions(UMS_ENDPOINTS.features, ['name', 'Name', 'code', 'Code']);
}

export async function createUserAccount(payload: {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<UserAccount | null> {
  return createResource<UserAccount>(UMS_ENDPOINTS.userAccounts, payload);
}

export async function updateUserAccount(
  publicId: string,
  payload: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    isActive: boolean;
  }>,
): Promise<UserAccount | null> {
  return updateResource<UserAccount>(UMS_ENDPOINTS.userAccounts, publicId, payload);
}

export async function createMasterRecord(
  endpoint: string,
  payload: Record<string, unknown>,
): Promise<Record<string, unknown> | null> {
  return createResource<Record<string, unknown>>(endpoint, payload);
}

export async function createBusinessUnit(
  payload: Record<string, unknown>,
): Promise<BusinessUnit | null> {
  return createResource<BusinessUnit>(UMS_ENDPOINTS.businessUnits, payload);
}

export async function createEmployee(payload: Record<string, unknown>): Promise<Employee | null> {
  return createResource<Employee>(UMS_ENDPOINTS.employees, payload);
}

export async function updateEmployee(
  publicId: string,
  payload: Record<string, unknown>,
): Promise<Employee | null> {
  return updateResource<Employee>(UMS_ENDPOINTS.employees, publicId, payload);
}

export async function softDeleteResource(endpoint: string, publicId: string): Promise<void> {
  await deleteResource(endpoint, publicId);
}

export { umsApi, fetchList, fetchByPublicId, createResource, updateResource, deleteResource };
