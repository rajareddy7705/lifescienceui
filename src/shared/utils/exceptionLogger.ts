export interface ExceptionContext {
  module: string;
  operation: string;
  details?: Record<string, unknown>;
}

export interface LoggedException {
  message: string;
  timestamp: string;
  context: ExceptionContext;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function extractErrorMessage(error: unknown): string {
  const axiosLike = asRecord(error);
  const response = asRecord(axiosLike?.response);
  const responseData = asRecord(response?.data);

  const apiMessage =
    responseData?.message ??
    responseData?.Message ??
    responseData?.error ??
    responseData?.Error;

  if (typeof apiMessage === 'string' && apiMessage.trim()) {
    return apiMessage;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return 'An unexpected error occurred.';
}

/** Shared exception logger used by all modules. */
export function logException(error: unknown, context: ExceptionContext): LoggedException {
  const logged: LoggedException = {
    message: extractErrorMessage(error),
    timestamp: new Date().toISOString(),
    context,
  };

  console.error(
    `[${context.module}] ${context.operation}`,
    logged.message,
    { ...context.details, error },
  );

  return logged;
}
