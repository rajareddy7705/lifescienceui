import { Spinner, Table } from 'react-bootstrap';
import type { DataGridProps } from '../../types/common';

export default function DataGrid<T extends object>({
  columns,
  data,
  keyField = 'id' as keyof T,
  emptyMessage = 'No records found.',
  isLoading = false,
}: DataGridProps<T>) {
  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" size="sm" />
        <div className="text-muted small mt-2">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="table-responsive ls-data-grid">
      <Table hover striped className="align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((col) => (
              <th key={String(col.key)} style={{ width: col.width }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center text-muted py-4">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={String(row[keyField] ?? index)}>
                {columns.map((col) => (
                  <td key={String(col.key)}>
                    {col.render
                      ? col.render(row)
                      : String(row[col.key as keyof T] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
}
