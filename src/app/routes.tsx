import { lazy, Suspense } from 'react';
import { Navigate, Outlet, type RouteObject } from 'react-router-dom';
import ProtectedRoute from '@core/auth/ProtectedRoute';
import { umsRoutes } from '@modules/ums/routes';
import { limsRoutes } from '@modules/lims/routes';

const LoginPage = lazy(() => import('@modules/auth/LoginPage'));
const HomePage = lazy(() => import('@modules/home/HomePage'));

function PageLoader() {
  return (
    <div className="ls-page-loader">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
}

function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>;
}

export const appRoutes: RouteObject[] = [
  {
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    path: '/home',
    element: (
      <ProtectedRoute>{withSuspense(<HomePage />)}</ProtectedRoute>
    ),
  },
  {
    element: (
      <ProtectedRoute>
        <Outlet />
      </ProtectedRoute>
    ),
    children: [umsRoutes, limsRoutes],
  },
  {
    path: '/',
    element: <Navigate to="/home" replace />,
  },
  {
    path: '*',
    element: <Navigate to="/home" replace />,
  },
];
