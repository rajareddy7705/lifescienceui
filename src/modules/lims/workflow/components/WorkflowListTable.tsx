import { useMemo, useState } from 'react';
import { Badge, Button, Card, Form, OverlayTrigger, Popover, Table } from 'react-bootstrap';
import type { Workflow } from '../types/workflowTypes';

interface WorkflowListTableProps {
  workflows: Workflow[];
  onEdit: (workflowId: string) => void;
  onAdd: () => void;
}

type StatusFilter = 'all' | 'active' | 'inactive';

const PAGE_INFO = (
  <Popover id="approval-flow-config-info" className="wf-page-info-popover">
    <Popover.Header as="h3">About Approval Flow Config</Popover.Header>
    <Popover.Body className="small">
      Configure multi-level approval workflows for LIMS processes such as chemical registration,
      sample worksheets, and release approvals. Create workflows, define approval levels, map
      approvers by department and role, and set routing for approve, revert, and reject actions.
      Active workflows are applied to new records; inactive workflows are kept for reference only.
    </Popover.Body>
  </Popover>
);

export default function WorkflowListTable({
  workflows,
  onEdit,
  onAdd,
}: WorkflowListTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return workflows.filter((wf) => {
      const matchesSearch =
        !query ||
        wf.workflowName.toLowerCase().includes(query) ||
        wf.sampleType.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && wf.isActive) ||
        (statusFilter === 'inactive' && !wf.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [workflows, search, statusFilter]);

  return (
    <div>
      <div className="wf-list-header mb-3">
        <div className="wf-list-header-title">
          <h1 className="h4 fw-bold mb-0">Approval Flow Config</h1>
          <OverlayTrigger trigger="click" placement="bottom" overlay={PAGE_INFO} rootClose>
            <button
              type="button"
              className="wf-info-btn"
              aria-label="About Approval Flow Config"
            >
              <i className="bi bi-info-circle" />
            </button>
          </OverlayTrigger>
        </div>

        <div className="wf-list-toolbar">
          <Form.Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="wf-list-toolbar-select"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Form.Select>
          <Form.Control
            type="search"
            placeholder="Search workflows..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="wf-list-toolbar-search"
            aria-label="Search workflows"
          />
          <Button variant="primary" onClick={onAdd} title="Add Workflow" aria-label="Add Workflow">
            <i className="bi bi-plus-lg" />
          </Button>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle wf-list-table">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 56 }}>#</th>
                  <th>Workflow Name</th>
                  <th>Sample Type</th>
                  <th style={{ width: 130 }}>No. of Levels</th>
                  <th style={{ width: 120 }}>Status</th>
                  <th style={{ width: 80 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-5">
                      No workflows found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((wf, index) => (
                    <tr key={wf.id}>
                      <td>{index + 1}</td>
                      <td className="fw-medium">{wf.workflowName}</td>
                      <td>{wf.sampleType || '—'}</td>
                      <td>{wf.levels.length}</td>
                      <td>
                        <Badge bg={wf.isActive ? 'success' : 'secondary'}>
                          {wf.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td>
                        <Button
                          variant="link"
                          size="sm"
                          className="p-0"
                          title="Edit workflow"
                          onClick={() => onEdit(wf.id)}
                        >
                          <i className="bi bi-pencil" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
