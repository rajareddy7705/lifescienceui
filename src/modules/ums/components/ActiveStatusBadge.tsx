import { Badge } from 'react-bootstrap';

export default function ActiveStatusBadge({ isActive }: { isActive?: boolean }) {
  return (
    <Badge bg={isActive !== false ? 'success' : 'secondary'}>
      {isActive !== false ? 'Active' : 'Inactive'}
    </Badge>
  );
}
