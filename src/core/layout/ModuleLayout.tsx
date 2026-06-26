import { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import type { ModuleDefinition } from '../config/modules';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

interface ModuleLayoutProps {
  module: ModuleDefinition;
}

const SIDEBAR_COLLAPSED_KEY = 'lifescienceui.sidebar.collapsed';

function ModuleLoader() {
  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading module...</span>
      </div>
    </div>
  );
}

export default function ModuleLayout({ module }: ModuleLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => sessionStorage.getItem(SIDEBAR_COLLAPSED_KEY) !== 'false',
  );

  useEffect(() => {
    sessionStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  return (
    <div className="ls-app-shell">
      <TopNavbar module={module} />
      <div className="ls-app-body">
        <Sidebar
          module={module}
          collapsed={sidebarCollapsed}
          onSetCollapsed={setSidebarCollapsed}
        />
        <main className="ls-main-content">
          <Suspense fallback={<ModuleLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
