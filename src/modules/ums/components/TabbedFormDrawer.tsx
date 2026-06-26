import { useState, type ReactNode } from 'react';
import { Button, Nav, Offcanvas } from 'react-bootstrap';

export interface TabbedDrawerTab {
  key: string;
  label: string;
  icon?: string;
  content: ReactNode;
}

interface TabbedFormDrawerProps {
  show: boolean;
  title: string;
  subtitle?: string;
  tabs: TabbedDrawerTab[];
  onHide: () => void;
  onSave: () => void;
  saveLabel?: string;
  isSaving?: boolean;
  saveDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function TabbedFormDrawer({
  show,
  title,
  subtitle,
  tabs,
  onHide,
  onSave,
  saveLabel = 'Save',
  isSaving = false,
  saveDisabled = false,
  size = 'lg',
}: TabbedFormDrawerProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.key ?? '');

  const activeContent = tabs.find((tab) => tab.key === activeTab)?.content;

  const handleHide = () => {
    setActiveTab(tabs[0]?.key ?? '');
    onHide();
  };

  return (
    <Offcanvas show={show} onHide={handleHide} placement="end" className={`ums-drawer ums-drawer--${size}`}>
      <Offcanvas.Header closeButton className="ums-drawer-header">
        <div>
          <Offcanvas.Title>{title}</Offcanvas.Title>
          {subtitle && <p className="text-muted small mb-0 mt-1">{subtitle}</p>}
        </div>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column p-0">
        <Nav variant="tabs" className="ums-drawer-tabs px-3 pt-2">
          {tabs.map((tab) => (
            <Nav.Item key={tab.key}>
              <Nav.Link
                active={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="ums-drawer-tab-link"
              >
                {tab.icon && <i className={`bi ${tab.icon} me-1`} />}
                {tab.label}
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>

        <div className="ums-drawer-body flex-grow-1 px-3 py-3">{activeContent}</div>

        <div className="ums-drawer-footer px-3 py-3 border-top d-flex justify-content-end gap-2">
          <Button variant="outline-secondary" onClick={handleHide} disabled={isSaving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onSave} disabled={saveDisabled || isSaving}>
            {isSaving ? (
              <>
                <span className="spinner-border spinner-border-sm me-1" role="status" />
                Saving...
              </>
            ) : (
              <>
                <i className="bi bi-check-lg me-1" />
                {saveLabel}
              </>
            )}
          </Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
