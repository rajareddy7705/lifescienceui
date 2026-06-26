import { useState } from 'react';
import { Badge, Button, Card, Form, Nav, OverlayTrigger, Popover, Spinner } from 'react-bootstrap';
import DynamicFieldsTab from './components/DynamicFieldsTab';
import FieldConfigurationTab from './components/FieldConfigurationTab';
import { useMapFieldsPage } from './hooks/useMapFieldsPage';

type TabKey = 'fields' | 'dynamic';

const PAGE_INFO = (
  <Popover id="map-fields-info" className="mf-page-info-popover">
    <Popover.Header as="h3">About Map Fields</Popover.Header>
    <Popover.Body className="small">
      Configure how form fields appear across LIMS pages. Forms are loaded from the form registry
      (lsp.formregistry) by BUID. Field configuration and dynamic fields are loaded and saved
      using the selected form public ID.
    </Popover.Body>
  </Popover>
);

export default function MapFieldsToPages() {
  const {
    forms,
    selectedForm,
    selectedPublicId,
    mapping,
    loadState,
    error,
    isDirty,
    saveMessage,
    selectForm,
    updateMapping,
    saveMapping,
    isFormDirty,
    isSaving,
  } = useMapFieldsPage();

  const [activeTab, setActiveTab] = useState<TabKey>('fields');

  const isLoadingForms =
    loadState === 'loading-forms' || (loadState === 'idle' && forms.length === 0);
  const isLoadingMapping = loadState === 'loading-mapping';

  const metadata = mapping?.metadata;
  const fieldCount = metadata?.fieldConfigurationCount ?? mapping?.fieldConfigurations.length ?? 0;
  const dynamicCount = metadata?.dynamicFieldCount ?? mapping?.dynamicFields.length ?? 0;
  const activeDynamicCount =
    metadata?.activeDynamicFieldCount ??
    mapping?.dynamicFields.filter((field) => field.isActive).length ??
    0;

  return (
    <div>
      <div className="mf-page-header mb-3">
        <div className="mf-page-header-title">
          <h1 className="h4 fw-bold mb-0">Map Fields</h1>
          <OverlayTrigger trigger="click" placement="bottom" overlay={PAGE_INFO} rootClose>
            <button type="button" className="mf-info-btn" aria-label="About Map Fields">
              <i className="bi bi-info-circle" />
            </button>
          </OverlayTrigger>
        </div>
        <p className="text-muted mb-0 mt-1">
          Map and configure form fields for LIMS pages — aliases, visibility, and dynamic extensions.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger py-2 d-flex align-items-start gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill mt-1" />
          <span>{error}</span>
        </div>
      )}

      <Card className="border-0 shadow-sm mb-3">
        <Card.Body className="py-3">
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="fw-semibold small text-uppercase text-muted mb-1">
                  Form
                </Form.Label>
                {isLoadingForms ? (
                  <div className="d-flex align-items-center gap-2 text-muted py-2">
                    <Spinner animation="border" size="sm" />
                    Loading forms...
                  </div>
                ) : (
                  <Form.Select
                    value={selectedPublicId ?? ''}
                    onChange={(e) => selectForm(e.target.value)}
                    aria-label="Select form"
                    disabled={forms.length === 0 || isSaving}
                  >
                    <option value="">Select a form...</option>
                    {forms.length === 0 ? (
                      <option value="" disabled>
                        No forms available
                      </option>
                    ) : (
                      forms.map((form) => (
                        <option key={form.publicId} value={form.publicId}>
                          {form.name}
                          {isFormDirty(form.publicId) ? ' *' : ''}
                        </option>
                      ))
                    )}
                  </Form.Select>
                )}
              </Form.Group>
            </div>
            <div className="col-md-4">
              <div className="mf-meta-item">
                <span className="mf-meta-label">Table Name</span>
                <code className="mf-meta-value">
                  {metadata?.tableName ?? selectedForm?.tableName ?? '—'}
                </code>
              </div>
            </div>
            <div className="col-md-4">
              <div className="mf-meta-item">
                <span className="mf-meta-label">Public ID</span>
                <Badge bg="primary" className="mf-meta-badge text-truncate">
                  {metadata?.publicId ?? selectedForm?.publicId ?? '—'}
                </Badge>
              </div>
            </div>
          </div>
          {metadata?.description && (
            <p className="text-muted small mb-0 mt-3">{metadata.description}</p>
          )}
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <div className="mf-tabs-header d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <Nav variant="tabs" className="mf-tabs border-0">
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'fields'}
                  onClick={() => setActiveTab('fields')}
                  className="mf-tab-link"
                >
                  Field Configuration
                  <Badge bg="secondary" className="ms-2 mf-tab-count">
                    {fieldCount}
                  </Badge>
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'dynamic'}
                  onClick={() => setActiveTab('dynamic')}
                  className="mf-tab-link"
                >
                  Dynamic Fields
                  <Badge bg="secondary" className="ms-2 mf-tab-count">
                    {dynamicCount}
                  </Badge>
                  {dynamicCount > 0 && activeDynamicCount < dynamicCount && (
                    <span className="text-muted small ms-1">
                      ({activeDynamicCount} active)
                    </span>
                  )}
                </Nav.Link>
              </Nav.Item>
            </Nav>

            <div className="d-flex align-items-center gap-2">
              {(isLoadingMapping || isSaving) && (
                <Spinner animation="border" size="sm" className="text-muted" />
              )}
              {saveMessage && (
                <span className="text-success small">
                  <i className="bi bi-check-circle me-1" />
                  {saveMessage}
                </span>
              )}
              {isDirty && !saveMessage && !isSaving && (
                <span className="text-warning small">
                  <i className="bi bi-exclamation-circle me-1" />
                  Unsaved changes
                </span>
              )}
              <Button
                variant="primary"
                onClick={() => void saveMapping()}
                disabled={!isDirty || !mapping || isSaving}
                className={!isDirty || isSaving ? 'mf-save-btn--disabled' : undefined}
              >
                <i className="bi bi-floppy me-1" />
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>

          <div className="mf-tab-content">
            {!mapping ? (
              <div className="text-center text-muted py-5">
                {isLoadingMapping ? 'Loading field configuration...' : 'Select a form to view fields.'}
              </div>
            ) : activeTab === 'fields' ? (
              <FieldConfigurationTab
                fields={mapping.fieldConfigurations}
                onChange={(fieldConfigurations) => updateMapping({ fieldConfigurations })}
                isLoading={isLoadingMapping}
              />
            ) : (
              <DynamicFieldsTab
                fields={mapping.dynamicFields}
                onChange={(dynamicFields) => updateMapping({ dynamicFields })}
                isLoading={isLoadingMapping}
              />
            )}
          </div>
        </Card.Body>
      </Card>

      {selectedForm && (
        <div className="mf-form-context mt-2 text-muted small">
          Viewing configuration for <strong>{metadata?.formName ?? selectedForm.name}</strong>
        </div>
      )}
    </div>
  );
}
