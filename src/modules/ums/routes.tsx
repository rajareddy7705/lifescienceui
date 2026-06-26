import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import ModuleLayout from '@core/layout/ModuleLayout';
import { MODULES } from '@core/config/modules';
import { getUmsRouteEntries } from './config/umsPages';

const UmsPage = lazy(() => import('./pages/UmsPage'));

export const umsRoutes: RouteObject = {
  path: 'ums',
  element: <ModuleLayout module={MODULES.ums} />,
  children: [
    { index: true, element: <UmsPage pageId="dashboard" /> },
    ...getUmsRouteEntries().map(({ path, pageId }) => ({
      path,
      element: <UmsPage pageId={pageId} />,
    })),
  ],
};
