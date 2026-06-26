import { useEffect, useMemo, useState } from 'react';
import { Badge, Card } from 'react-bootstrap';
import { DataGrid, DateFilter, Pagination, SearchBox } from '@shared/components';
import { fetchSamples, type LimsSample } from '../api/limsApi';

const statusVariant: Record<LimsSample['status'], string> = {
  Pending: 'warning',
  'In Progress': 'info',
  Completed: 'success',
};

export default function LimsSamplesPage() {
  const [samples, setSamples] = useState<LimsSample[]>([]);
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    fetchSamples().then(setSamples);
  }, []);

  const filtered = useMemo(() => {
    return samples.filter((sample) => {
      const matchesSearch =
        !search ||
        sample.sampleId.toLowerCase().includes(search.toLowerCase()) ||
        sample.testType.toLowerCase().includes(search.toLowerCase()) ||
        sample.analyst.toLowerCase().includes(search.toLowerCase());

      const matchesFrom = !fromDate || sample.receivedDate >= fromDate;
      const matchesTo = !toDate || sample.receivedDate <= toDate;

      return matchesSearch && matchesFrom && matchesTo;
    });
  }, [samples, search, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <div className="ls-page-header">
        <div>
          <h1 className="h4 fw-bold mb-1">Samples</h1>
          <p className="text-muted mb-0">Track and manage laboratory samples.</p>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <SearchBox value={search} onChange={setSearch} placeholder="Search samples..." />
            </div>
            <div className="col-md-6">
              <DateFilter
                fromDate={fromDate}
                toDate={toDate}
                onFromChange={setFromDate}
                onToChange={setToDate}
                label="Received Date"
              />
            </div>
          </div>

          <DataGrid<LimsSample>
            data={paged}
            columns={[
              { key: 'sampleId', header: 'Sample ID' },
              { key: 'testType', header: 'Test Type' },
              {
                key: 'status',
                header: 'Status',
                render: (row: LimsSample) => (
                  <Badge bg={statusVariant[row.status]} text={row.status === 'Pending' ? 'dark' : undefined}>
                    {row.status}
                  </Badge>
                ),
              },
              { key: 'receivedDate', header: 'Received' },
              { key: 'analyst', header: 'Analyst' },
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
