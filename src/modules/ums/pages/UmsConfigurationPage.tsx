import { lazy, Suspense } from 'react';
import { Spinner } from 'react-bootstrap';
import type { UmsConfigurationComponent } from '../config/umsPages';

const ApprovalflowConfigList = lazy(
  () => import('@modules/lims/pages/ApprovalflowConfigList'),
);
const LimsPlaceholderPage = lazy(() => import('@modules/lims/pages/LimsPlaceholderPage'));
const MapFieldsToPages = lazy(() => import('@modules/lims/configuration/MapFieldsToPages'));

function ConfigLoader() {
  return (
    <div className="text-center py-5">
      <Spinner animation="border" size="sm" variant="primary" />
      <div className="text-muted small mt-2">Loading configuration...</div>
    </div>
  );
}

interface UmsConfigurationPageProps {
  component: UmsConfigurationComponent;
}

export default function UmsConfigurationPage({ component }: UmsConfigurationPageProps) {
  return (
    <Suspense fallback={<ConfigLoader />}>
      {component === 'approvalFlow' && <ApprovalflowConfigList />}
      {component === 'reportBuilder' && (
        <LimsPlaceholderPage title="Report Builder Design" />
      )}
      {component === 'mapFields' && <MapFieldsToPages />}
    </Suspense>
  );
}
