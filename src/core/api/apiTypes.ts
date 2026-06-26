export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  count: number;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/** Unwraps `{ success, data, count }` or a bare array from API responses. */
export function unwrapListData<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    return raw as T[];
  }

  const record = asRecord(raw);
  if (!record) {
    return [];
  }

  const data = record.data ?? record.Data ?? record.items ?? record.Items;
  return Array.isArray(data) ? (data as T[]) : [];
}

export function isApiSuccess(raw: unknown): boolean {
  const record = asRecord(raw);
  if (!record) {
    return Array.isArray(raw);
  }

  if (record.success === undefined && record.Success === undefined) {
    return true;
  }

  return Boolean(record.success ?? record.Success);
}

/** Unwraps `{ success, data: T }` where data is a single object. */
export function unwrapObjectData<T>(raw: unknown): T | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const data = record.data ?? record.Data ?? record.result ?? record.Result;

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return data as T;
  }

  if (!record.data && !record.Data) {
    return record as T;
  }

  return null;
}
