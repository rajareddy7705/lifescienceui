export type ApprovalStatus = 'Draft' | 'PendingApproval' | 'Approved' | 'Rejected';

export interface UmsEntityBase {
  publicId: string;
  isActive?: boolean;
  approvalStatus?: ApprovalStatus;
}

export interface BusinessUnit extends UmsEntityBase {
  name: string;
  code: string;
  description?: string;
}

export interface Department extends UmsEntityBase {
  name: string;
  code: string;
  buPublicId?: string;
  buName?: string;
}

export interface Designation extends UmsEntityBase {
  name: string;
  code: string;
  departmentPublicId?: string;
  departmentName?: string;
}

export interface UmsModule extends UmsEntityBase {
  name: string;
  code: string;
  description?: string;
}

export interface Feature extends UmsEntityBase {
  name: string;
  code: string;
  modulePublicId?: string;
  moduleName?: string;
}

export interface Role extends UmsEntityBase {
  name: string;
  code: string;
  description?: string;
}

export interface UserAccount extends UmsEntityBase {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Employee extends UmsEntityBase {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  buPublicId?: string;
  buName?: string;
  departmentPublicId?: string;
  departmentName?: string;
  designationPublicId?: string;
  designationName?: string;
  userAccountPublicId?: string;
}

export interface EmployeeRole extends UmsEntityBase {
  employeePublicId: string;
  employeeName?: string;
  rolePublicId: string;
  roleName?: string;
}

export interface RoleFeature extends UmsEntityBase {
  rolePublicId: string;
  roleName?: string;
  featurePublicId: string;
  featureName?: string;
}

export interface DepartmentRole extends UmsEntityBase {
  departmentPublicId: string;
  departmentName?: string;
  rolePublicId: string;
  roleName?: string;
}

export interface EmployeeTransfer extends UmsEntityBase {
  employeePublicId: string;
  employeeName?: string;
  fromDepartmentPublicId?: string;
  toDepartmentPublicId?: string;
  fromDepartmentName?: string;
  toDepartmentName?: string;
  transferDate?: string;
  reason?: string;
}

export interface AuditTrail extends UmsEntityBase {
  entityType: string;
  action: string;
  performedBy: string;
  performedAt: string;
  details?: string;
}

export interface ApprovalHistory extends UmsEntityBase {
  entityType: string;
  entityPublicId: string;
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: string;
  comments?: string;
}

export interface ElectronicSignature extends UmsEntityBase {
  entityType: string;
  entityPublicId: string;
  signedBy: string;
  signedAt: string;
  meaning?: string;
}

export interface DropdownOption {
  publicId: string;
  label: string;
}

export interface UserAccountFormState {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  isActive: boolean;
}

export interface EmployeeFormState {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  buPublicId: string;
  departmentPublicId: string;
  designationPublicId: string;
  userAccountPublicId: string;
  rolePublicIds: string[];
  isActive: boolean;
}
