import type { NavChildItem, NavItem } from '@core/config/navTypes';
import type { MasterResourceKey } from './masterResources';

/** Unique page id — used by routes and the page renderer. */
export type UmsPageId =
  | 'dashboard'
  | 'corporateBu'
  | 'businessUnits'
  | 'departments'
  | 'designations'
  | 'locations'
  | 'employees'
  | 'employeeTransfers'
  | 'employeeRoleAssignment'
  | 'employeeBuAssignment'
  | 'modules'
  | 'features'
  | 'roles'
  | 'roleFeatureMapping'
  | 'departmentRoleMapping'
  | 'userAccessMatrix'
  | 'approvalFlowConfiguration'
  | 'reportBuilderDesign'
  | 'mapFields';

export type UmsConfigurationComponent = 'approvalFlow' | 'reportBuilder' | 'mapFields';

export type UmsPageKind =
  | 'dashboard'
  | 'resource'
  | 'employees'
  | 'userAccessMatrix'
  | 'placeholder'
  | 'configuration';

export interface UmsPageDefinition {
  id: UmsPageId;
  route: string;
  title: string;
  description: string;
  icon: string;
  kind: UmsPageKind;
  resourceKey?: MasterResourceKey;
  entityLabel?: string;
  mapFieldsPageName?: string;
  placeholderNote?: string;
  configurationComponent?: UmsConfigurationComponent;
}

/** All UMS screens — single source of truth for titles, paths, and render type. */
export const UMS_PAGES: Record<UmsPageId, UmsPageDefinition> = {
  dashboard: {
    id: 'dashboard',
    route: '',
    title: 'Dashboard',
    description: 'User management overview and quick actions.',
    icon: 'bi-speedometer2',
    kind: 'dashboard',
  },
  corporateBu: {
    id: 'corporateBu',
    route: 'organization/corporate-bu',
    title: 'Corporate BU',
    description: 'Top-level corporate business units in your organization hierarchy.',
    icon: 'bi-building',
    kind: 'resource',
    resourceKey: 'businessUnits',
    entityLabel: 'Corporate BU',
    mapFieldsPageName: 'Business Unit',
  },
  businessUnits: {
    id: 'businessUnits',
    route: 'organization/business-units',
    title: 'Business Unit (BU)',
    description: 'Operational business units used for employee and access scoping.',
    icon: 'bi-diagram-3',
    kind: 'resource',
    resourceKey: 'businessUnits',
  },
  departments: {
    id: 'departments',
    route: 'organization/departments',
    title: 'Department',
    description: 'Departments within business units.',
    icon: 'bi-diagram-2',
    kind: 'resource',
    resourceKey: 'departments',
  },
  designations: {
    id: 'designations',
    route: 'organization/designations',
    title: 'Designation',
    description: 'Job titles and designations linked to departments.',
    icon: 'bi-person-badge',
    kind: 'resource',
    resourceKey: 'designations',
  },
  locations: {
    id: 'locations',
    route: 'organization/locations',
    title: 'Location / Site',
    description: 'Physical sites and locations for organizational mapping.',
    icon: 'bi-geo-alt',
    kind: 'placeholder',
    placeholderNote: 'Location master API will be wired when available on LifeScience.API.',
  },
  employees: {
    id: 'employees',
    route: 'employees',
    title: 'Employee',
    description: 'Create and manage employees — profile, organization, and roles in separate tabs.',
    icon: 'bi-person-vcard',
    kind: 'employees',
  },
  employeeTransfers: {
    id: 'employeeTransfers',
    route: 'employees/transfers',
    title: 'Employee Transfer',
    description: 'Record and review employee movement between departments.',
    icon: 'bi-arrow-left-right',
    kind: 'resource',
    resourceKey: 'employeeTransfers',
  },
  employeeRoleAssignment: {
    id: 'employeeRoleAssignment',
    route: 'employees/role-assignment',
    title: 'Employee Role Assignment',
    description: 'Assign security roles directly to employees.',
    icon: 'bi-person-check',
    kind: 'resource',
    resourceKey: 'employeeRoles',
  },
  employeeBuAssignment: {
    id: 'employeeBuAssignment',
    route: 'employees/bu-assignment',
    title: 'Employee BU Assignment',
    description: 'Assign employees to business units.',
    icon: 'bi-person-workspace',
    kind: 'placeholder',
    placeholderNote: 'Employee BU assignment API will be wired when available on LifeScience.API.',
  },
  modules: {
    id: 'modules',
    route: 'security/modules',
    title: 'Modules',
    description: 'Application modules that group features for access control.',
    icon: 'bi-grid-3x3-gap',
    kind: 'resource',
    resourceKey: 'modules',
  },
  features: {
    id: 'features',
    route: 'security/features',
    title: 'Features',
    description: 'Granular features assigned to roles.',
    icon: 'bi-puzzle',
    kind: 'resource',
    resourceKey: 'features',
  },
  roles: {
    id: 'roles',
    route: 'security/roles',
    title: 'Roles',
    description: 'Security roles that bundle permissions.',
    icon: 'bi-shield-lock',
    kind: 'resource',
    resourceKey: 'roles',
  },
  roleFeatureMapping: {
    id: 'roleFeatureMapping',
    route: 'security/role-features',
    title: 'Role Feature Mapping',
    description: 'Map features to roles for permission control.',
    icon: 'bi-link-45deg',
    kind: 'resource',
    resourceKey: 'roleFeatures',
  },
  departmentRoleMapping: {
    id: 'departmentRoleMapping',
    route: 'security/department-roles',
    title: 'Department Role Mapping',
    description: 'Default roles applied to departments.',
    icon: 'bi-building-check',
    kind: 'resource',
    resourceKey: 'departmentRoles',
  },
  userAccessMatrix: {
    id: 'userAccessMatrix',
    route: 'security/user-access',
    title: 'User Access Matrix',
    description: 'Overview of user accounts and their system access.',
    icon: 'bi-table',
    kind: 'userAccessMatrix',
  },
  approvalFlowConfiguration: {
    id: 'approvalFlowConfiguration',
    route: 'configuration/approval-flow',
    title: 'Approval Flow Configuration',
    description: 'Design and manage multi-level approval workflows.',
    icon: 'bi-diagram-2-fill',
    kind: 'configuration',
    configurationComponent: 'approvalFlow',
  },
  reportBuilderDesign: {
    id: 'reportBuilderDesign',
    route: 'configuration/report-builder',
    title: 'Report Builder Design',
    description: 'Configure report templates and layouts.',
    icon: 'bi-file-earmark-richtext',
    kind: 'configuration',
    configurationComponent: 'reportBuilder',
  },
  mapFields: {
    id: 'mapFields',
    route: 'configuration/map-fields',
    title: 'Map Fields',
    description: 'Map and configure form fields — aliases, visibility, and dynamic extensions.',
    icon: 'bi-input-cursor-text',
    kind: 'configuration',
    configurationComponent: 'mapFields',
  },
};

interface NavGroupDefinition {
  label: string;
  icon: string;
  pages: UmsPageId[];
}

/** Sidebar groups — matches the expected UMS navigation layout. */
const UMS_NAV_GROUPS: NavGroupDefinition[] = [
  {
    label: 'Organization Masters',
    icon: 'bi-buildings',
    pages: ['corporateBu', 'businessUnits', 'departments', 'designations', 'locations'],
  },
  {
    label: 'Employee Management',
    icon: 'bi-people',
    pages: ['employees', 'employeeTransfers', 'employeeRoleAssignment', 'employeeBuAssignment'],
  },
  {
    label: 'Security Management',
    icon: 'bi-shield-check',
    pages: [
      'modules',
      'features',
      'roles',
      'roleFeatureMapping',
      'departmentRoleMapping',
      'userAccessMatrix',
    ],
  },
  {
    label: 'Configuration',
    icon: 'bi-gear-fill',
    pages: ['approvalFlowConfiguration', 'reportBuilderDesign', 'mapFields'],
  },
];

const UMS_BASE = '/ums';

function pagePath(pageId: UmsPageId): string {
  const page = UMS_PAGES[pageId];
  return page.route ? `${UMS_BASE}/${page.route}` : UMS_BASE;
}

/** Builds sidebar nav items for MODULES.ums.navItems */
export function buildUmsNavItems(): NavItem[] {
  const dashboard = UMS_PAGES.dashboard;

  const groups: NavItem[] = UMS_NAV_GROUPS.map((group) => ({
    label: group.label,
    icon: group.icon,
    children: group.pages.map(
      (pageId): NavChildItem => ({
        label: UMS_PAGES[pageId].title,
        path: pagePath(pageId),
      }),
    ),
  }));

  return [
    { label: dashboard.title, path: UMS_BASE, icon: dashboard.icon },
    ...groups,
  ];
}

/** Route paths (relative to /ums) for React Router — excludes dashboard index. */
export function getUmsRouteEntries(): { path: string; pageId: UmsPageId }[] {
  return (Object.keys(UMS_PAGES) as UmsPageId[])
    .filter((id) => id !== 'dashboard')
    .map((pageId) => ({
      path: UMS_PAGES[pageId].route,
      pageId,
    }));
}

export function getUmsQuickLinks(): { label: string; path: string; icon: string }[] {
  return UMS_NAV_GROUPS.flatMap((group) =>
    group.pages.slice(0, 2).map((pageId) => ({
      label: UMS_PAGES[pageId].title,
      path: pagePath(pageId),
      icon: UMS_PAGES[pageId].icon,
    })),
  );
}
