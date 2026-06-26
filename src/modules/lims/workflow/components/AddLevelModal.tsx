import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Form, Modal, Table } from 'react-bootstrap';
import { MultiSelectDropdown } from '@shared/components';
import {
  getDepartments,
  getEmployeesByDepartmentAndRole,
  getRolesByDepartment,
} from '../mock/workflowMockData';
import type {
  ApprovalType,
  LevelFormDraft,
  WorkflowLevel,
} from '../types/workflowTypes';
import {
  approverRowsToMappings,
  generateRowId,
  getLevelRoutingLabel,
  mappingsToApproverRows,
} from '../utils/workflowHelpers';

interface AddLevelModalProps {
  show: boolean;
  onHide: () => void;
  existingLevels: WorkflowLevel[];
  editingLevel?: WorkflowLevel | null;
  onSave: (level: WorkflowLevel) => void;
}

const EMPTY_DRAFT = (): LevelFormDraft => ({
  levelNumber: 2,
  levelName: '',
  approvalType: 'Anyone',
  onApproveLevel: null,
  onRevertLevel: null,
  onRejectLevel: null,
  approverRows: [],
});

export default function AddLevelModal({
  show,
  onHide,
  existingLevels,
  editingLevel,
  onSave,
}: AddLevelModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [draft, setDraft] = useState<LevelFormDraft>(EMPTY_DRAFT());
  const [deptId, setDeptId] = useState<number | ''>('');
  const [roleId, setRoleId] = useState<number | ''>('');
  const [employeeIds, setEmployeeIds] = useState<number[]>([]);

  const departments = getDepartments();
  const roles = useMemo(
    () => (deptId === '' ? [] : getRolesByDepartment(Number(deptId))),
    [deptId],
  );
  const employees = useMemo(
    () =>
      deptId === '' || roleId === ''
        ? []
        : getEmployeesByDepartmentAndRole(Number(deptId), Number(roleId)),
    [deptId, roleId],
  );

  const employeeOptions = useMemo(
    () => employees.map((emp) => ({ value: emp.id, label: emp.name })),
    [employees],
  );

  const routingOptions = useMemo(
    () =>
      existingLevels.map((level) => ({
        value: level.Level,
        label: `${level.LevelName} L${level.Level}`,
      })),
    [existingLevels],
  );

  useEffect(() => {
    if (!show) return;

    if (editingLevel) {
      setDraft({
        levelNumber: editingLevel.Level,
        levelName: editingLevel.LevelName,
        approvalType: editingLevel.ApprovalType,
        onApproveLevel: editingLevel.OnApproveLevel,
        onRevertLevel: editingLevel.OnRevertLevel,
        onRejectLevel: editingLevel.OnRejectLevel,
        approverRows: mappingsToApproverRows(editingLevel.ApproverMappings),
      });
    } else {
      const nextLevel =
        existingLevels.length > 0
          ? Math.max(...existingLevels.map((l) => l.Level)) + 1
          : 2;
      setDraft({ ...EMPTY_DRAFT(), levelNumber: nextLevel });
    }
    setStep(1);
    setDeptId('');
    setRoleId('');
    setEmployeeIds([]);
  }, [show, editingLevel, existingLevels]);

  const handleAddApproverRow = () => {
    if (deptId === '' || roleId === '' || employeeIds.length === 0) return;

    const existingKey = draft.approverRows.find(
      (row) => row.departmentId === Number(deptId) && row.roleId === Number(roleId),
    );

    if (existingKey) {
      setDraft((prev) => ({
        ...prev,
        approverRows: prev.approverRows.map((row) =>
          row.id === existingKey.id
            ? {
                ...row,
                employeeIds: [...new Set([...row.employeeIds, ...employeeIds])],
              }
            : row,
        ),
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        approverRows: [
          ...prev.approverRows,
          {
            id: generateRowId(),
            departmentId: Number(deptId),
            roleId: Number(roleId),
            employeeIds: [...employeeIds],
          },
        ],
      }));
    }

    setEmployeeIds([]);
  };

  const handleRemoveApproverRow = (rowId: string) => {
    setDraft((prev) => ({
      ...prev,
      approverRows: prev.approverRows.filter((row) => row.id !== rowId),
    }));
  };

  const handleSaveLevel = () => {
    const level: WorkflowLevel = {
      Level: draft.levelNumber,
      LevelName: draft.levelName.trim(),
      ApprovalType: draft.approvalType,
      OnApproveLevel: draft.onApproveLevel,
      OnRevertLevel: draft.onRevertLevel,
      OnRejectLevel: draft.onRejectLevel,
      ApproverMappings: approverRowsToMappings(draft.approverRows),
      ApproveBtnVisibility: true,
      RevertBtnVisibility: draft.onRevertLevel != null,
      RejectBtnVisibility: draft.onRejectLevel != null,
      isNew: !editingLevel,
    };
    onSave(level);
    onHide();
  };

  const canProceedStep1 = draft.levelName.trim().length > 0;
  const canSaveLevel = draft.levelName.trim().length > 0 && draft.approverRows.length > 0;

  const renderRoutingSelect = (
    label: string,
    value: number | null,
    onChange: (val: number | null) => void,
  ) => (
    <Form.Group className="mb-2">
      <Form.Label className="small mb-1">{label}</Form.Label>
      <Form.Select
        value={value ?? ''}
        onChange={(e) =>
          onChange(e.target.value === '' ? null : Number(e.target.value))
        }
      >
        <option value="">None / Final</option>
        {routingOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
  );

  const getDeptName = (id: number) => departments.find((d) => d.id === id)?.name ?? '';
  const getRoleName = (departmentId: number, roleIdValue: number) =>
    getRolesByDepartment(departmentId).find((r) => r.id === roleIdValue)?.name ?? '';

  const getEmployeeName = (departmentId: number, roleIdValue: number, empId: number) =>
    getEmployeesByDepartmentAndRole(departmentId, roleIdValue).find((e) => e.id === empId)
      ?.name ?? '';

  return (
    <Modal show={show} onHide={onHide} size="lg" centered className="wf-level-modal">
      <Modal.Header closeButton>
        <Modal.Title>
          {editingLevel ? `Edit Level ${draft.levelNumber}` : `Add Level ${draft.levelNumber}`}
          <Badge bg="light" text="dark" className="ms-2 fw-normal">
            Step {step} of 2
          </Badge>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {step === 1 ? (
          <>
            <Form.Group className="mb-3">
              <Form.Label>Level Number</Form.Label>
              <Form.Control value={draft.levelNumber} readOnly disabled />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>
                Level Name <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                value={draft.levelName}
                onChange={(e) => setDraft((prev) => ({ ...prev, levelName: e.target.value }))}
                placeholder="e.g. QC Review"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Approval Type</Form.Label>
              <Form.Select
                value={draft.approvalType}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    approvalType: e.target.value as ApprovalType,
                  }))
                }
              >
                <option value="Anyone">Anyone</option>
                <option value="Everyone">Everyone</option>
              </Form.Select>
            </Form.Group>

            <div className="wf-routing-section">
              <div className="fw-semibold mb-2">Routing</div>
              {renderRoutingSelect('On Approve go to', draft.onApproveLevel, (val) =>
                setDraft((prev) => ({ ...prev, onApproveLevel: val })),
              )}
              {renderRoutingSelect('On Revert go to', draft.onRevertLevel, (val) =>
                setDraft((prev) => ({ ...prev, onRevertLevel: val })),
              )}
              {renderRoutingSelect('On Reject go to', draft.onRejectLevel, (val) =>
                setDraft((prev) => ({ ...prev, onRejectLevel: val })),
              )}
            </div>
          </>
        ) : (
          <>
            <div className="wf-approver-form row g-2 align-items-end mb-3">
              <div className="col-md-3">
                <Form.Label className="small">Department</Form.Label>
                <Form.Select
                  value={deptId}
                  onChange={(e) => {
                    setDeptId(e.target.value === '' ? '' : Number(e.target.value));
                    setRoleId('');
                    setEmployeeIds([]);
                  }}
                >
                  <option value="">Select</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-md-3">
                <Form.Label className="small">Role</Form.Label>
                <Form.Select
                  value={roleId}
                  onChange={(e) => {
                    setRoleId(e.target.value === '' ? '' : Number(e.target.value));
                    setEmployeeIds([]);
                  }}
                  disabled={deptId === ''}
                >
                  <option value="">Select</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-md-4">
                <Form.Label className="small">Employee(s)</Form.Label>
                <MultiSelectDropdown
                  id="approver-employees"
                  options={employeeOptions}
                  value={employeeIds}
                  onChange={(selected) => setEmployeeIds(selected.map(Number))}
                  placeholder="Select employee(s)"
                  disabled={roleId === ''}
                  emptyMessage="No employees for this role"
                />
              </div>
              <div className="col-md-2">
                <Button
                  variant="outline-primary"
                  className="w-100"
                  onClick={handleAddApproverRow}
                  disabled={deptId === '' || roleId === '' || employeeIds.length === 0}
                >
                  <i className="bi bi-plus-lg me-1" />
                  Add
                </Button>
              </div>
            </div>

            <div className="table-responsive">
              <Table size="sm" bordered hover className="mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Department</th>
                    <th>Role</th>
                    <th>Employee(s)</th>
                    <th style={{ width: 60 }} />
                  </tr>
                </thead>
                <tbody>
                  {draft.approverRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-3">
                        No approvers added yet.
                      </td>
                    </tr>
                  ) : (
                    draft.approverRows.map((row) => (
                      <tr key={row.id}>
                        <td>{getDeptName(row.departmentId)}</td>
                        <td>{getRoleName(row.departmentId, row.roleId)}</td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {row.employeeIds.map((empId) => (
                              <span key={empId} className="wf-employee-pill">
                                {getEmployeeName(row.departmentId, row.roleId, empId)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="text-center">
                          <Button
                            variant="link"
                            size="sm"
                            className="text-danger p-0"
                            onClick={() => handleRemoveApproverRow(row.id)}
                          >
                            <i className="bi bi-trash" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>

            <div className="mt-3 p-2 bg-light rounded small">
              <strong>Routing preview:</strong>{' '}
              Approve → {getLevelRoutingLabel(existingLevels, draft.onApproveLevel)} | Revert →{' '}
              {getLevelRoutingLabel(existingLevels, draft.onRevertLevel)} | Reject →{' '}
              {getLevelRoutingLabel(existingLevels, draft.onRejectLevel)}
            </div>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        {step === 1 ? (
          <>
            <Button variant="outline-secondary" onClick={onHide}>
              Cancel
            </Button>
            <Button variant="primary" disabled={!canProceedStep1} onClick={() => setStep(2)}>
              Next: Add Approvers →
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline-secondary" onClick={() => setStep(1)}>
              ← Back
            </Button>
            <Button variant="primary" disabled={!canSaveLevel} onClick={handleSaveLevel}>
              Save Level
            </Button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
}
