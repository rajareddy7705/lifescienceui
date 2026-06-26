import { logException, type LoggedException } from '@shared/utils/exceptionLogger';

const MODULE = 'LIMS';

export function logLimsException(
  error: unknown,
  operation: string,
  details?: Record<string, unknown>,
): LoggedException {
  return logException(error, { module: MODULE, operation, details });
}
