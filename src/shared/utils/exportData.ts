import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export interface ExportColumnDef {
  field: string;
  header: string;
}

export interface ExportOptions<T extends object> {
  data: T[];
  columns: ExportColumnDef[];
  visibleFields: string[];
  fileName: string;
  title?: string;
  filterSummary?: string;
  getCellValue?: (row: T, field: string) => string;
  excludeFields?: string[];
}

const DEFAULT_EXCLUDE_FIELDS = ['history', 'actions'];

function resolveExportColumns(
  columns: ExportColumnDef[],
  visibleFields: string[],
  excludeFields: string[],
): ExportColumnDef[] {
  return columns.filter(
    (col) =>
      visibleFields.includes(col.field) && !excludeFields.includes(col.field),
  );
}

function resolveRows<T extends object>(
  data: T[],
  exportColumns: ExportColumnDef[],
  getCellValue?: (row: T, field: string) => string,
): string[][] {
  return data.map((row) =>
    exportColumns.map((col) => {
      if (getCellValue) {
        return getCellValue(row, col.field);
      }
      const value = row[col.field as keyof T];
      return value === undefined || value === null ? '' : String(value);
    }),
  );
}

export function exportToExcel<T extends object>(options: ExportOptions<T>): void {
  const {
    data,
    columns,
    visibleFields,
    fileName,
    title,
    filterSummary,
    getCellValue,
    excludeFields = DEFAULT_EXCLUDE_FIELDS,
  } = options;

  const exportColumns = resolveExportColumns(columns, visibleFields, excludeFields);
  if (exportColumns.length === 0 || data.length === 0) return;

  const headers = exportColumns.map((c) => c.header);
  const rows = resolveRows(data, exportColumns, getCellValue);
  const sheetRows: string[][] = [];

  if (title) sheetRows.push([title]);
  if (filterSummary) sheetRows.push([filterSummary]);
  if (title || filterSummary) sheetRows.push([]);
  sheetRows.push(headers, ...rows);

  const worksheet = XLSX.utils.aoa_to_sheet(sheetRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Export');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

export function exportToPdf<T extends object>(options: ExportOptions<T>): void {
  const {
    data,
    columns,
    visibleFields,
    fileName,
    title,
    filterSummary,
    getCellValue,
    excludeFields = DEFAULT_EXCLUDE_FIELDS,
  } = options;

  const exportColumns = resolveExportColumns(columns, visibleFields, excludeFields);
  if (exportColumns.length === 0 || data.length === 0) return;

  const headers = exportColumns.map((c) => c.header);
  const rows = resolveRows(data, exportColumns, getCellValue);
  const doc = new jsPDF({ orientation: 'landscape' });
  let startY = 14;

  if (title) {
    doc.setFontSize(14);
    doc.text(title, 14, startY);
    startY += 8;
  }

  if (filterSummary) {
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(filterSummary, 14, startY);
    doc.setTextColor(0);
    startY += 8;
  }

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [13, 71, 161] },
  });

  doc.save(`${fileName}.pdf`);
}
