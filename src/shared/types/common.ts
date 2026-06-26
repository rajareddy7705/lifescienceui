export interface GridColumn<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
}

export interface DataGridProps<T extends object> {
  columns: GridColumn<T>[];
  data: T[];
  keyField?: keyof T;
  emptyMessage?: string;
  isLoading?: boolean;
}

export type { GridColumn as ColumnDef };
