import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Card } from 'react-bootstrap';
import { DataGrid, Pagination, SearchBox } from '@shared/components';
import { fetchUserAccounts } from '../api/umsApi';
import ActiveStatusBadge from '../components/ActiveStatusBadge';
import UmsPageHeader from '../components/UmsPageHeader';
import type { UserAccount } from '../types/umsTypes';

export default function UserAccessMatrixPage() {
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pageSize = 10;

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setAccounts(await fetchUserAccounts());
    } catch {
      setError('Unable to load user accounts. Ensure LifeScience.API is running.');
      setAccounts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return accounts;
    return accounts.filter(
      (a) =>
        a.userId?.toLowerCase().includes(term) ||
        a.firstName?.toLowerCase().includes(term) ||
        a.lastName?.toLowerCase().includes(term) ||
        a.email?.toLowerCase().includes(term),
    );
  }, [accounts, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <UmsPageHeader
        title="User Access Matrix"
        description="Overview of user accounts and login access. Role details are managed under Employee Role Assignment and Role Feature Mapping."
        icon="bi-table"
        actions={
          <Button variant="outline-secondary" size="sm" onClick={() => void loadData()}>
            <i className="bi bi-arrow-clockwise me-1" />
            Refresh
          </Button>
        }
      />

      <div className="ums-info-banner mb-3">
        <i className="bi bi-info-circle me-2" />
        Passwords are never shown in lists. Use User Account create/update forms to set credentials.
      </div>

      {error && (
        <Alert variant="warning" className="py-2 mb-3">
          {error}
        </Alert>
      )}

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <div className="ums-toolbar mb-3">
            <SearchBox
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search by user ID, name, or email..."
            />
          </div>

          <DataGrid<UserAccount>
            data={paged}
            keyField="publicId"
            isLoading={isLoading}
            emptyMessage="No user accounts found."
            columns={[
              { key: 'userId', header: 'User ID' },
              {
                key: 'name',
                header: 'Name',
                render: (row) => `${row.firstName} ${row.lastName}`.trim(),
              },
              { key: 'email', header: 'Email' },
              {
                key: 'isActive',
                header: 'Access',
                render: (row) => <ActiveStatusBadge isActive={row.isActive} />,
              },
              {
                key: 'publicId',
                header: 'Public ID',
                render: (row) =>
                  row.publicId ? (
                    <code className="ums-public-id" title={row.publicId}>
                      {row.publicId.slice(0, 8)}…
                    </code>
                  ) : (
                    '—'
                  ),
              },
              {
                key: 'roles',
                header: 'Roles',
                render: () => (
                  <Badge bg="light" text="dark">
                    View in Role Assignment
                  </Badge>
                ),
              },
            ]}
          />

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </Card.Body>
      </Card>
    </div>
  );
}
