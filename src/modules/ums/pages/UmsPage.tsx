import MasterResourcePage from '../components/MasterResourcePage';
import UmsPageHeader from '../components/UmsPageHeader';
import { UMS_PAGES, type UmsPageId } from '../config/umsPages';
import EmployeesPage from './EmployeesPage';
import UmsConfigurationPage from './UmsConfigurationPage';
import UmsDashboard from './UmsDashboard';
import UserAccessMatrixPage from './UserAccessMatrixPage';

interface UmsPageProps {
  pageId: UmsPageId;
}

function PlaceholderContent({ pageId }: { pageId: UmsPageId }) {
  const page = UMS_PAGES[pageId];

  return (
    <div>
      <UmsPageHeader title={page.title} description={page.description} icon={page.icon} />
      <div className="ums-placeholder-card">
        <i className={`bi ${page.icon} ums-placeholder-icon`} />
        <h2 className="h6 fw-semibold">{page.title}</h2>
        <p className="text-muted mb-0">
          {page.placeholderNote ?? `${page.title} screen is ready for API integration.`}
        </p>
      </div>
    </div>
  );
}

/** Renders the correct screen for a UMS page id. */
export default function UmsPage({ pageId }: UmsPageProps) {
  const page = UMS_PAGES[pageId];

  switch (page.kind) {
    case 'dashboard':
      return <UmsDashboard />;
    case 'resource':
      return (
        <MasterResourcePage
          resourceKey={page.resourceKey!}
          pageOverride={{
            title: page.title,
            description: page.description,
            icon: page.icon,
            entityLabel: page.entityLabel,
            mapFieldsPageName: page.mapFieldsPageName,
          }}
        />
      );
    case 'employees':
      return <EmployeesPage />;
    case 'userAccessMatrix':
      return <UserAccessMatrixPage />;
    case 'configuration':
      return <UmsConfigurationPage component={page.configurationComponent!} />;
    case 'placeholder':
      return <PlaceholderContent pageId={pageId} />;
    default:
      return <PlaceholderContent pageId={pageId} />;
  }
}
