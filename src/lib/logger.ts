// Create typed logger interface
export interface Logger {
  error: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  info: (message: string, meta?: Record<string, unknown>) => void;
  http: (message: string, meta?: Record<string, unknown>) => void;
  debug: (message: string, meta?: Record<string, unknown>) => void;
}

// Simple console-based logger that works in both client and server
const createConsoleLogger = (): Logger => ({
  error: (message: string, meta?: Record<string, unknown>) => {
    if (meta && Object.keys(meta).length > 0) {
      console.error(`[ERROR] ${message}`, meta);
    } else {
      console.error(`[ERROR] ${message}`);
    }
  },
  warn: (message: string, meta?: Record<string, unknown>) => {
    if (meta && Object.keys(meta).length > 0) {
      console.warn(`[WARN] ${message}`, meta);
    } else {
      console.warn(`[WARN] ${message}`);
    }
  },
  info: (message: string, meta?: Record<string, unknown>) => {
    if (meta && Object.keys(meta).length > 0) {
      console.info(`[INFO] ${message}`, meta);
    } else {
      console.info(`[INFO] ${message}`);
    }
  },
  http: (message: string, meta?: Record<string, unknown>) => {
    if (meta && Object.keys(meta).length > 0) {
      console.log(`[HTTP] ${message}`, meta);
    } else {
      console.log(`[HTTP] ${message}`);
    }
  },
  debug: (message: string, meta?: Record<string, unknown>) => {
    if (process.env.NODE_ENV === 'development') {
      if (meta && Object.keys(meta).length > 0) {
        console.debug(`[DEBUG] ${message}`, meta);
      } else {
        console.debug(`[DEBUG] ${message}`);
      }
    }
  },
});

// Export the logger
export const log: Logger = createConsoleLogger();

// Default export for backward compatibility
export default log;
