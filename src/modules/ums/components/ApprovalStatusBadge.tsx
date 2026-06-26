import { Badge } from 'react-bootstrap';
import type { ApprovalStatus } from '../types/umsTypes';

const STATUS_VARIANT: Record<ApprovalStatus, string> = {
  Draft: 'secondary',
  PendingApproval: 'warning',
  Approved: 'success',
  Rejected: 'danger',
};

const STATUS_LABEL: Record<ApprovalStatus, string> = {
  Draft: 'Draft',
  PendingApproval: 'Pending Approval',
  Approved: 'Approved',
  Rejected: 'Rejected',
};

export default function ApprovalStatusBadge({ status }: { status?: ApprovalStatus | string }) {
  if (!status) return <span className="text-muted">—</span>;

  const key = status as ApprovalStatus;
  const variant = STATUS_VARIANT[key] ?? 'secondary';
  const label = STATUS_LABEL[key] ?? status;

  return <Badge bg={variant}>{label}</Badge>;
}
