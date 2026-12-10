/**
 * Structured JSON logger for server observability without raw console calls elsewhere.
 * Emits single-line JSON entries suitable for Cloud Run logging.
 * @see CODE_QUALITY.md
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

type LogFields = Record<string, string | number | boolean | undefined>;

function writeLog(level: LogLevel, message: string, fields?: LogFields): void {
  const payload = JSON.stringify({
    level,
    message,
    timestamp: new Date().toISOString(),
    ...fields,
  });
  if (level === 'error') {
    console.error(payload);
    return;
  }
  if (level === 'warn') {
    console.warn(payload);
    return;
  }
  console.info(payload);
}

/** Shared server logger with semantic severity methods. */
export const logger = {
  debug: (message: string, fields?: LogFields): void => {
    writeLog('debug', message, fields);
  },
  info: (message: string, fields?: LogFields): void => {
    writeLog('info', message, fields);
  },
  warn: (message: string, fields?: LogFields): void => {
    writeLog('warn', message, fields);
  },
  error: (message: string, fields?: LogFields): void => {
    writeLog('error', message, fields);
  },
};
