import type { NavItem } from './navTypes';
import { buildUmsNavItems } from '@modules/ums/config/umsPages';

export type { NavChildItem, NavItem } from './navTypes';

export interface ModuleDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  color: string;
  basePath: string;
  navItems: NavItem[];
}

export const MODULES: Record<'ums' | 'lims', ModuleDefinition> = {
  ums: {
    id: 'ums',
    name: 'User Management System',
    shortName: 'UMS',
    description: 'Manage users, roles, permissions, and organizational access.',
    icon: 'bi-people-fill',
    color: '#0d6efd',
    basePath: '/ums',
    navItems: buildUmsNavItems(),
  },
  lims: {
    id: 'lims',
    name: 'Laboratory Information Management System',
    shortName: 'LIMS',
    description: 'Manage masters, configuration, organizational data, and lab reports.',
    icon: 'bi-flask',
    color: '#198754',
    basePath: '/lims',
    navItems: [
      { label: 'Dashboard', path: '/lims', icon: 'bi-speedometer2' },
      {
        label: 'Masters',
        icon: 'bi-collection-fill',
        children: [
          { label: 'Product', path: '/lims/masters/product' },
          { label: 'Test Plan', path: '/lims/masters/test-plan' },
          { label: 'Sample Type', path: '/lims/masters/sample-type' },
        ],
      },
      {
        label: 'Configuration',
        icon: 'bi-gear-fill',
        children: [
          { label: 'Approval Flow Configuration', path: '/lims/configuration/approval-flow' },
          { label: 'Report Builder Design', path: '/lims/configuration/report-builder' },
          { label: 'Map Fields', path: '/lims/configuration/map-fields' },
        ],
      },
      {
        label: 'Organizational Master',
        icon: 'bi-building-fill',
        children: [
          { label: 'Vendor', path: '/lims/organizational/vendor' },
          { label: 'Customer', path: '/lims/organizational/customer' },
          { label: 'Manufacturer', path: '/lims/organizational/manufacturer' },
        ],
      },
      { label: 'Reports', path: '/lims/reports', icon: 'bi-file-earmark-bar-graph-fill' },
    ],
  },
};

export const FUTURE_MODULES = [
  { id: 'dms', name: 'Document Management System', shortName: 'DMS', icon: 'bi-folder2-open' },
  { id: 'qms', name: 'Quality Management System', shortName: 'QMS', icon: 'bi-patch-check-fill' },
];
