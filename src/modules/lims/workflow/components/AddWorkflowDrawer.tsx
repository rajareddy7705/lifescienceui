import { useState } from 'react';
import { Button, Form, Offcanvas } from 'react-bootstrap';
import { getSampleTypes, getWorkflowNames } from '../mock/workflowMockData';
import type { NewWorkflowForm } from '../types/workflowTypes';

interface AddWorkflowDrawerProps {
  show: boolean;
  onHide: () => void;
  onSave: (form: NewWorkflowForm) => void;
}

export default function AddWorkflowDrawer({ show, onHide, onSave }: AddWorkflowDrawerProps) {
  const [workflowNameId, setWorkflowNameId] = useState<number | ''>('');
  const [sampleTypeId, setSampleTypeId] = useState<number | ''>('');
  const [isActive, setIsActive] = useState(true);
  const sampleTypes = getSampleTypes();
  const workflowNames = getWorkflowNames();

  const resetForm = () => {
    setWorkflowNameId('');
    setSampleTypeId('');
    setIsActive(true);
  };

  const handleClose = () => {
    resetForm();
    onHide();
  };

  const handleSave = () => {
    if (workflowNameId === '') return;
    const selected = workflowNames.find((wf) => wf.id === Number(workflowNameId));
    if (!selected) return;

    onSave({
      workflowNameId: selected.id,
      workflowName: selected.name,
      sampleTypeId: sampleTypeId === '' ? null : Number(sampleTypeId),
      isActive,
    });
    resetForm();
  };

  return (
    <Offcanvas show={show} onHide={handleClose} placement="end" className="wf-drawer">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>Add Workflow</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>
              Workflow Name <span className="text-danger">*</span>
            </Form.Label>
            <Form.Select
              value={workflowNameId}
              onChange={(e) =>
                setWorkflowNameId(e.target.value === '' ? '' : Number(e.target.value))
              }
            >
              <option value="">Select workflow name</option>
              {workflowNames.map((wf) => (
                <option key={wf.id} value={wf.id}>
                  {wf.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Sample Type</Form.Label>
            <Form.Select
              value={sampleTypeId}
              onChange={(e) =>
                setSampleTypeId(e.target.value === '' ? '' : Number(e.target.value))
              }
            >
              <option value="">Select sample type (optional)</option>
              {sampleTypes.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Check
              type="switch"
              id="wf-status-switch"
              label={isActive ? 'Active' : 'Inactive'}
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
          </Form.Group>

          <div className="wf-preview-card">
            <div className="wf-preview-card-title">Level Preview</div>
            <div className="wf-preview-card-body">
              <strong>Level 1 — Initiator</strong>
              <div className="text-muted small mt-1">Auto-added, record creator</div>
            </div>
          </div>
        </Form>

        <div className="mt-auto pt-3 border-top d-flex gap-2">
          <Button variant="outline-secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={workflowNameId === ''}>
            Save &amp; Build Levels
          </Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
