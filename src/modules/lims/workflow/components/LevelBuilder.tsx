import { useState } from 'react';
import { Badge, Button, Card, Form } from 'react-bootstrap';
import type { Workflow, WorkflowLevel, WorkflowPayload } from '../types/workflowTypes';
import {
  buildWorkflowPayload,
  getEmployeeInitials,
  getLevelRoutingLabel,
  remapRoutingAfterDelete,
  renumberLevels,
} from '../utils/workflowHelpers';
import AddLevelModal from './AddLevelModal';

interface LevelBuilderProps {
  workflow: Workflow;
  mode: 'create' | 'edit';
  onBack: () => void;
  onSave: (workflow: Workflow, payload: WorkflowPayload) => void;
}

export default function LevelBuilder({ workflow, mode, onBack, onSave }: LevelBuilderProps) {
  const [draft, setDraft] = useState<Workflow>(workflow);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [editingLevel, setEditingLevel] = useState<WorkflowLevel | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [lastPayload, setLastPayload] = useState<WorkflowPayload | null>(null);

  const sortedLevels = [...draft.levels].sort((a, b) => a.Level - b.Level);

  const handleToggleActive = (checked: boolean) => {
    setDraft((prev) => ({ ...prev, isActive: checked }));
  };

  const handleOpenAddLevel = () => {
    setEditingLevel(null);
    setShowLevelModal(true);
  };

  const handleEditLevel = (level: WorkflowLevel) => {
    setEditingLevel(level);
    setShowLevelModal(true);
  };

  const handleDeleteLevel = (levelNumber: number) => {
    if (levelNumber === 1) return;
    const remaining = draft.levels.filter((l) => l.Level !== levelNumber);
    const remapped = remapRoutingAfterDelete(remaining, levelNumber);
    setDraft((prev) => ({ ...prev, levels: renumberLevels(remapped) }));
  };

  const handleSaveLevel = (level: WorkflowLevel) => {
    setDraft((prev) => {
      const exists = prev.levels.some((l) => l.Level === level.Level);
      const levels = exists
        ? prev.levels.map((l) => (l.Level === level.Level ? level : l))
        : [...prev.levels, level];
      return { ...prev, levels: renumberLevels(levels) };
    });
    setEditingLevel(null);
  };

  const handleSubmit = () => {
    const payload = buildWorkflowPayload(draft);
    setLastPayload(payload);
    setShowJson(true);
    onSave({ ...draft, modifiedBy: 1 }, payload);
  };

  return (
    <div className="wf-builder">
      <div className="ls-page-header d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
        <div>
          <Button variant="link" className="p-0 mb-2 text-decoration-none" onClick={onBack}>
            <i className="bi bi-arrow-left me-1" />
            Back to list
          </Button>
          <h1 className="h4 fw-bold mb-1">{draft.workflowName}</h1>
          <p className="text-muted mb-0">
            {mode === 'edit' ? 'Edit workflow levels and routing' : 'Build approval levels'}
            {draft.sampleType ? ` · ${draft.sampleType}` : ''}
          </p>
        </div>
        <div className="d-flex align-items-center gap-3">
          {mode === 'edit' && (
            <Form.Check
              type="switch"
              id="builder-status-switch"
              label={draft.isActive ? 'Active' : 'Inactive'}
              checked={draft.isActive}
              onChange={(e) => handleToggleActive(e.target.checked)}
            />
          )}
          <Button variant="primary" onClick={handleOpenAddLevel}>
            <i className="bi bi-plus-lg me-1" />
            Add Level
          </Button>
        </div>
      </div>

      <div className="wf-level-chain">
        {sortedLevels.map((level, index) => (
          <div key={level.Level}>
            <Card
              className={`wf-level-card border-0 shadow-sm ${
                level.Level === 1 ? 'wf-level-card--initiator' : ''
              }`}
            >
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="wf-level-badge">L{level.Level}</span>
                      <strong>{level.LevelName}</strong>
                      <Badge bg={level.ApprovalType === 'Anyone' ? 'info' : 'primary'}>
                        {level.ApprovalType}
                      </Badge>
                      {level.Level === 1 && (
                        <Badge bg="secondary">Auto-added</Badge>
                      )}
                    </div>
                    {level.Level === 1 ? (
                      <div className="text-muted small">Record creator — not editable</div>
                    ) : (
                      <div className="wf-routing-boxes">
                        <span className="wf-route wf-route--approve">
                          On Approve: {getLevelRoutingLabel(sortedLevels, level.OnApproveLevel)}
                        </span>
                        <span className="wf-route wf-route--revert">
                          On Revert: {getLevelRoutingLabel(sortedLevels, level.OnRevertLevel)}
                        </span>
                        <span className="wf-route wf-route--reject">
                          On Reject: {getLevelRoutingLabel(sortedLevels, level.OnRejectLevel)}
                        </span>
                      </div>
                    )}
                  </div>
                  {level.Level > 1 && (
                    <div className="d-flex gap-1">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleEditLevel(level)}
                      >
                        <i className="bi bi-pencil" />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteLevel(level.Level)}
                      >
                        <i className="bi bi-trash" />
                      </Button>
                    </div>
                  )}
                </div>

                {level.Level > 1 && (
                  <div className="wf-approver-list">
                    {level.ApproverMappings.length === 0 ? (
                      <div className="text-muted small">No approvers mapped</div>
                    ) : (
                      level.ApproverMappings.map((mapping) => (
                        <div key={`${mapping.EmployeeId}-${mapping.RoleId}`} className="wf-approver-item">
                          <div className="wf-avatar">
                            {getEmployeeInitials(mapping.EmployeeName)}
                          </div>
                          <div>
                            <div className="fw-medium">{mapping.EmployeeName}</div>
                            <div className="text-muted small">
                              {mapping.DepartmentName} · {mapping.RoleName}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </Card.Body>
            </Card>

            {index < sortedLevels.length - 1 && (
              <div className="wf-level-arrow">
                <i className="bi bi-arrow-down" />
              </div>
            )}
          </div>
        ))}

        <button type="button" className="wf-add-level-row" onClick={handleOpenAddLevel}>
          <i className="bi bi-plus-lg me-2" />
          Add another level
        </button>
      </div>

      <div className="wf-builder-footer">
        <div className="text-muted">
          Total levels: <strong>{sortedLevels.length}</strong>
        </div>
        <Button variant="success" onClick={handleSubmit}>
          {mode === 'edit' ? 'Save Changes' : 'Submit Workflow'}
        </Button>
      </div>

      {showJson && lastPayload && (
        <Card className="border-0 shadow-sm mt-3">
          <Card.Header className="bg-white fw-semibold">Generated JSON Output</Card.Header>
          <Card.Body>
            <pre className="wf-json-preview mb-0">{JSON.stringify(lastPayload, null, 2)}</pre>
          </Card.Body>
        </Card>
      )}

      <AddLevelModal
        show={showLevelModal}
        onHide={() => {
          setShowLevelModal(false);
          setEditingLevel(null);
        }}
        existingLevels={sortedLevels}
        editingLevel={editingLevel}
        onSave={handleSaveLevel}
      />
    </div>
  );
}
