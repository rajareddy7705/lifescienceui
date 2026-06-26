import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import ModuleLayout from '@core/layout/ModuleLayout';
import { MODULES } from '@core/config/modules';

const LimsDashboard = lazy(() => import('./pages/LimsDashboard'));
const LimsPlaceholderPage = lazy(() => import('./pages/LimsPlaceholderPage'));
const ApprovalflowConfigList = lazy(() => import('./pages/ApprovalflowConfigList'));
const MapFieldsToPages = lazy(() => import('./configuration/MapFieldsToPages'));

export const limsRoutes: RouteObject = {
  path: 'lims',
  element: <ModuleLayout module={MODULES.lims} />,
  children: [
    { index: true, element: <LimsDashboard /> },
    { path: 'masters/product', element: <LimsPlaceholderPage title="Product" /> },
    { path: 'masters/test-plan', element: <LimsPlaceholderPage title="Test Plan" /> },
    { path: 'masters/sample-type', element: <LimsPlaceholderPage title="Sample Type" /> },
    {
      path: 'configuration/approval-flow',
      element: <ApprovalflowConfigList />,
    },
    {
      path: 'configuration/report-builder',
      element: <LimsPlaceholderPage title="Report Builder Design" />,
    },
    {
      path: 'configuration/map-fields',
      element: <MapFieldsToPages />,
    },
    { path: 'organizational/vendor', element: <LimsPlaceholderPage title="Vendor" /> },
    { path: 'organizational/customer', element: <LimsPlaceholderPage title="Customer" /> },
    {
      path: 'organizational/manufacturer',
      element: <LimsPlaceholderPage title="Manufacturer" />,
    },
    { path: 'reports', element: <LimsPlaceholderPage title="Reports" /> },
  ],
};
