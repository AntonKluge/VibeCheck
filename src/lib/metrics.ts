import { promises as fs } from 'fs';
import path from 'path';
import { log } from './logger';

export interface MetricsEvent {
  sessionId: string;
  userId: string;
  event: string | object;
  timestamp: number;
  eventId: string;
  metadata?: Record<string, unknown>;
}

export class MetricsLogger {
  private static metricsDir = path.join('/metrics');

  /**
   * Ensures the metrics directory exists
   */
  private static async ensureMetricsDir(): Promise<void> {
    try {
      await fs.access(this.metricsDir);
    } catch {
      await fs.mkdir(this.metricsDir, { recursive: true });
      log.debug('[Metrics] Created metrics directory');
    }
  }

  /**
   * Gets the file path for metrics based on session and user ID
   */
  private static getMetricsFilePath(): string {
    const currentDate = new Date().toISOString().split('T')[0];
    const filename = `${currentDate}.jsonl`;
    return path.join(this.metricsDir, filename);
  }

  /**
   * Logs a metrics event to the appropriate file
   */
  public static async logEvent(
    sessionId: string,
    userId: string,
    event: string | object,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const eventId = Math.random().toString(36).substring(7);
    const timestamp = Date.now();

    const metricsEvent: MetricsEvent = {
      sessionId,
      userId,
      event,
      timestamp,
      eventId,
      ...(metadata && { metadata }),
    };

    try {
      await this.ensureMetricsDir();

      const filePath = this.getMetricsFilePath();
      const logLine = JSON.stringify(metricsEvent) + '\n';

      await fs.appendFile(filePath, logLine, 'utf8');

      log.info('[Metrics] Event logged successfully', {
        sessionId,
        userId,
        eventId,
        event: typeof event === 'object' ? JSON.stringify(event) : event,
        metadata,
        filePath,
      });
    } catch (error) {
      log.error('[Metrics] Failed to log event', {
        sessionId,
        userId,
        eventId,
        error: String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      throw error;
    }
  }

  /**
   * Retrieves all metrics events for a specific session and user
   */
  public static async getEvents(
    sessionId: string,
    userId: string,
  ): Promise<MetricsEvent[]> {
    try {
      const filePath = this.getMetricsFilePath();

      try {
        const content = await fs.readFile(filePath, 'utf8');
        return content
          .split('\n')
          .filter((line) => line.trim())
          .map((line) => JSON.parse(line) as MetricsEvent);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
          log.debug('[Metrics] No metrics file found for user', {
            sessionId,
            userId,
            filePath,
          });
          return [];
        }
        throw error;
      }
    } catch (error) {
      log.error('[Metrics] Failed to retrieve events', {
        sessionId,
        userId,
        error: String(error),
      });
      throw error;
    }
  }

  /**
   * Gets all metrics files for a specific session
   */
  public static async getSessionMetricsFiles(
    sessionId: string,
  ): Promise<string[]> {
    try {
      await this.ensureMetricsDir();

      const files = await fs.readdir(this.metricsDir);
      return files.filter((file) => file.startsWith(`${sessionId}_`));
    } catch (error) {
      log.error('[Metrics] Failed to get session metrics files', {
        sessionId,
        error: String(error),
      });
      throw error;
    }
  }

  /**
   * Cleans up old metrics files (older than specified days)
   */
  public static async cleanupOldFiles(daysToKeep: number = 30): Promise<void> {
    try {
      await this.ensureMetricsDir();

      const files = await fs.readdir(this.metricsDir);
      const cutoffTime = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;

      let cleanedCount = 0;

      for (const file of files) {
        const filePath = path.join(this.metricsDir, file);
        const stats = await fs.stat(filePath);

        if (stats.mtime.getTime() < cutoffTime) {
          await fs.unlink(filePath);
          cleanedCount++;
        }
      }

      log.info('[Metrics] Cleanup completed', {
        totalFiles: files.length,
        cleanedCount,
        daysToKeep,
      });
    } catch (error) {
      log.error('[Metrics] Failed to cleanup old files', {
        error: String(error),
      });
      throw error;
    }
  }
}
