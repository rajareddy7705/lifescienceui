import { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { exportToExcel, exportToPdf, type ExportColumnDef } from '../../utils/exportData';

export type ExportFormat = 'excel' | 'pdf';

export interface ExportButtonProps<T extends object> {
  data: T[];
  columns: ExportColumnDef[];
  visibleFields: string[];
  fileName?: string;
  title?: string;
  filterSummary?: string;
  disabled?: boolean;
  getCellValue?: (row: T, field: string) => string;
  excludeFields?: string[];
}

export default function ExportButton<T extends object>({
  data,
  columns,
  visibleFields,
  fileName = 'export',
  title,
  filterSummary,
  disabled = false,
  getCellValue,
  excludeFields,
}: ExportButtonProps<T>) {
  const [show, setShow] = useState(false);

  const exportableColumnCount = columns.filter(
    (col) =>
      visibleFields.includes(col.field) &&
      !(excludeFields ?? ['history', 'actions']).includes(col.field),
  ).length;

  const isDisabled = disabled || data.length === 0 || exportableColumnCount === 0;

  const handleExport = (format: ExportFormat) => {
    const options = {
      data,
      columns,
      visibleFields,
      fileName,
      title,
      filterSummary,
      getCellValue,
      excludeFields,
    };

    if (format === 'excel') {
      exportToExcel(options);
    } else {
      exportToPdf(options);
    }

    setShow(false);
  };

  return (
    <Dropdown show={show} onToggle={(next) => setShow(next)}>
      <Dropdown.Toggle
        variant="outline-secondary"
        id="export-dropdown"
        disabled={isDisabled}
      >
        <i className="bi bi-download me-1" />
        Export
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Item onClick={() => handleExport('excel')}>
          <i className="bi bi-file-earmark-excel me-2 text-success" />
          Download Excel
        </Dropdown.Item>
        <Dropdown.Item onClick={() => handleExport('pdf')}>
          <i className="bi bi-file-earmark-pdf me-2 text-danger" />
          Download PDF
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
