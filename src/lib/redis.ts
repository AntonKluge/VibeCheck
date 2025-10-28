import { VibeEvent, Session, VibeStats, SessionData, VibeType } from '@/types';
import { log } from './logger';
import type { RedisClientType } from 'redis';
import { createClient } from 'redis';

// Redis client setup
let redis: RedisClientType | null = null;

async function getRedisClient(): Promise<RedisClientType> {
  if (redis) return redis;

  const redisUrl =
    process.env.REDIS_URL ||
    `redis://${process.env.REDIS_HOST || '192.168.188.81'}:${process.env.REDIS_PORT || '23132'}`;

  log.info(`[Redis] Connecting to Redis at: ${redisUrl}`);

  redis = createClient({
    url: redisUrl,
    socket: {
      reconnectStrategy: (retries: number) => {
        if (retries > 3) {
          log.error('[Redis] Max reconnection attempts reached');
          return false;
        }
        return Math.min(retries * 50, 500);
      },
    },
  });

  redis.on('error', (err: Error) => {
    log.error('[Redis] Redis client error:', { error: err.message });
  });

  redis.on('connect', () => {
    log.info('[Redis] Redis client connected successfully');
  });

  redis.on('ready', () => {
    log.info('[Redis] Redis client ready to accept commands');
  });

  redis.on('reconnecting', () => {
    log.warn('[Redis] Redis client reconnecting...');
  });

  await redis.connect();

  // Test the connection
  await redis.ping();
  log.info('[Redis] Redis connection verified with ping');

  return redis;
}

// Redis store implementation
class RedisStore {
  private redisClient: RedisClientType;

  constructor(redisClient: RedisClientType) {
    this.redisClient = redisClient;
  }

  async setSession(sessionId: string, session: Session): Promise<void> {
    log.debug(`[RedisStore] Setting session: ${sessionId}`, { session });

    const key = `session:${sessionId}`;
    await this.redisClient.setEx(key, 3600 * 24, JSON.stringify(session)); // 24 hour expiry

    log.info(`[RedisStore] Session ${sessionId} stored successfully in Redis`);
  }

  async getSession(sessionId: string): Promise<Session | null> {
    log.debug(`[RedisStore] Retrieving session: ${sessionId}`);

    const key = `session:${sessionId}`;
    const data = await this.redisClient.get(key);

    if (data) {
      const session = JSON.parse(data);
      log.info(`[RedisStore] Session ${sessionId} found successfully`);
      return session;
    } else {
      log.warn(`[RedisStore] Session ${sessionId} not found in Redis`);
      return null;
    }
  }

  async addVibeEvent(event: VibeEvent): Promise<void> {
    log.debug(`[RedisStore] Adding vibe event to session: ${event.sessionId}`, {
      event,
    });

    const key = `vibes:${event.sessionId}`;

    // Special logic: If user votes "thumbs-up" after "confused" within 5 minutes, remove the confused vote
    if (event.vibeType === 'thumbs-up') {
      log.debug(
        `[RedisStore] Thumbs-up vote detected, checking for recent confused votes from user ${event.userId}`,
      );

      // Get all current events for this session
      const allEvents = await this.redisClient.lRange(key, 0, -1);
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

      // Parse events and find confused votes from same user within 5 minutes
      const eventsToKeep: string[] = [];
      let removedConfusedCount = 0;

      for (const eventStr of allEvents) {
        try {
          const existingEvent = JSON.parse(eventStr);

          // Check if this is a confused vote from the same user within 5 minutes
          if (
            existingEvent.userId === event.userId &&
            existingEvent.vibeType === 'confused' &&
            existingEvent.timestamp > fiveMinutesAgo
          ) {
            log.info(
              `[RedisStore] Removing confused vote from user ${event.userId} at ${new Date(existingEvent.timestamp).toISOString()}`,
            );
            removedConfusedCount++;
            // Don't add this event to eventsToKeep (effectively removing it)
          } else {
            eventsToKeep.push(eventStr);
          }
        } catch (error) {
          log.error(
            `[RedisStore] Failed to parse event during vote replacement:`,
            {
              error: String(error),
              eventStr,
            },
          );
          // Keep malformed events to avoid data loss
          eventsToKeep.push(eventStr);
        }
      }

      // If we removed any confused votes, rebuild the list and clear the confused rate limit
      if (removedConfusedCount > 0) {
        log.info(
          `[RedisStore] Rebuilding events list after removing ${removedConfusedCount} confused vote(s) from user ${event.userId}`,
        );

        // Delete the current list
        await this.redisClient.del(key);

        // Re-add all the events we want to keep
        if (eventsToKeep.length > 0) {
          await this.redisClient.rPush(key, eventsToKeep);
        }

        // Set expiry on the rebuilt list
        await this.redisClient.expire(key, 3600 * 24); // 24 hour expiry

        // Clear the rate limit for confused votes since they were canceled out
        const confusedRateLimitKey = `rate_limit:${event.sessionId}:${event.userId}:confused`;
        await this.redisClient.del(confusedRateLimitKey);
        log.info(
          `[RedisStore] Cleared confused rate limit for user ${event.userId} due to vote cancellation`,
        );
      }
    }

    // Special logic: If user votes "confused" after "thumbs-up" within 5 minutes, remove the thumbs-up vote
    if (event.vibeType === 'confused') {
      log.debug(
        `[RedisStore] Confused vote detected, checking for recent thumbs-up votes from user ${event.userId}`,
      );

      // Get all current events for this session
      const allEvents = await this.redisClient.lRange(key, 0, -1);
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

      // Parse events and find thumbs-up votes from same user within 5 minutes
      const eventsToKeep: string[] = [];
      let removedThumbsUpCount = 0;

      for (const eventStr of allEvents) {
        try {
          const existingEvent = JSON.parse(eventStr);

          // Check if this is a thumbs-up vote from the same user within 5 minutes
          if (
            existingEvent.userId === event.userId &&
            existingEvent.vibeType === 'thumbs-up' &&
            existingEvent.timestamp > fiveMinutesAgo
          ) {
            log.info(
              `[RedisStore] Removing thumbs-up vote from user ${event.userId} at ${new Date(existingEvent.timestamp).toISOString()}`,
            );
            removedThumbsUpCount++;
            // Don't add this event to eventsToKeep (effectively removing it)
          } else {
            eventsToKeep.push(eventStr);
          }
        } catch (error) {
          log.error(
            `[RedisStore] Failed to parse event during vote replacement:`,
            {
              error: String(error),
              eventStr,
            },
          );
          // Keep malformed events to avoid data loss
          eventsToKeep.push(eventStr);
        }
      }

      // If we removed any thumbs-up votes, rebuild the list and clear the thumbs-up rate limit
      if (removedThumbsUpCount > 0) {
        log.info(
          `[RedisStore] Rebuilding events list after removing ${removedThumbsUpCount} thumbs-up vote(s) from user ${event.userId}`,
        );

        // Delete the current list
        await this.redisClient.del(key);

        // Re-add all the events we want to keep
        if (eventsToKeep.length > 0) {
          await this.redisClient.rPush(key, eventsToKeep);
        }

        // Set expiry on the rebuilt list
        await this.redisClient.expire(key, 3600 * 24); // 24 hour expiry

        // Clear the rate limit for thumbs-up votes since they were canceled out
        const thumbsUpRateLimitKey = `rate_limit:${event.sessionId}:${event.userId}:thumbs-up`;
        await this.redisClient.del(thumbsUpRateLimitKey);
        log.info(
          `[RedisStore] Cleared thumbs-up rate limit for user ${event.userId} due to vote cancellation`,
        );
      }
    }

    // Add the new event to Redis list
    await this.redisClient.rPush(key, JSON.stringify(event));
    await this.redisClient.expire(key, 3600 * 24); // 24 hour expiry

    const count = await this.redisClient.lLen(key);

    // Verify the event was stored correctly by retrieving and parsing it
    try {
      const storedEvents = await this.redisClient.lRange(key, -1, -1);
      if (storedEvents.length > 0) {
        const parsedEvent = JSON.parse(storedEvents[0]);
        console.log(`[RedisStore] Verified stored event:`, parsedEvent);
      }
    } catch (error) {
      log.error(`[RedisStore] Failed to verify stored event:`, {
        error: String(error),
      });
    }

    log.info(
      `[RedisStore] Vibe event added to session ${event.sessionId}. Total events: ${count}`,
      { vibeType: event.vibeType, eventId: event.id },
    );
  }

  async getVibeEvents(sessionId: string): Promise<VibeEvent[]> {
    const key = `vibes:${sessionId}`;
    const events = await this.redisClient.lRange(key, 0, -1);

    // Parse events with error handling
    const parsedEvents: VibeEvent[] = [];
    events.forEach((eventStr: string, index) => {
      try {
        const event = JSON.parse(eventStr);
        // Validate event structure
        if (
          event &&
          event.id &&
          event.sessionId &&
          event.vibeType &&
          event.timestamp
        ) {
          parsedEvents.push(event);
        } else {
          console.warn(
            `[RedisStore] Invalid event structure at index ${index}:`,
            event,
          );
        }
      } catch (error) {
        console.error(
          `[RedisStore] Failed to parse event at index ${index}:`,
          eventStr,
          String(error),
        );
      }
    });

    // Get expiration time from environment variable (default 5 minutes)
    const expirationMinutes = parseInt(
      process.env.VIBE_EXPIRATION_MINUTES || '5',
      10,
    );
    const expirationMs = expirationMinutes * 60 * 1000;
    const cutoffTime = Date.now() - expirationMs;

    // Filter out events older than the expiration time
    const recentEvents = parsedEvents.filter(
      (event) => event.timestamp > cutoffTime,
    );

    // Sort events by timestamp (newest first) for consistent ordering
    recentEvents.sort((a, b) => b.timestamp - a.timestamp);

    log.debug(
      `[RedisStore] Retrieved ${parsedEvents.length} total events, ${recentEvents.length} within ${expirationMinutes} minutes for session ${sessionId}`,
    );

    return recentEvents;
  }

  async getVibeStats(sessionId: string): Promise<VibeStats> {
    const events = await this.getVibeEvents(sessionId); // This now returns only non-expired events
    const expirationMinutes = parseInt(
      process.env.VIBE_EXPIRATION_MINUTES || '5',
      10,
    );

    console.log(
      `[RedisStore] getVibeStats - Processing ${events.length} recent events (${expirationMinutes}min)`,
    );

    // Initialize stats with zero values to ensure consistency
    const stats: VibeStats = {
      'thumbs-up': 0,
      confused: 0,
      sleepy: 0,
    };

    // Process each event and increment the appropriate counter
    events.forEach((event, index) => {
      if (event && event.vibeType && stats.hasOwnProperty(event.vibeType)) {
        stats[event.vibeType]++;
        console.log(
          `[RedisStore] Event ${index + 1}: ${event.vibeType} (total: ${stats[event.vibeType]})`,
        );
      } else {
        console.warn(`[RedisStore] Invalid event at index ${index}:`, event);
      }
    });

    console.log(
      `[RedisStore] getVibeStats - Final stats (${expirationMinutes}min):`,
      stats,
    );
    return stats;
  }

  async setUserRateLimit(
    sessionId: string,
    userId: string,
    vibeType: VibeType,
    timestamp: number,
    ttlMinutes: number,
  ): Promise<void> {
    log.debug(
      `[RedisStore] Setting rate limit for user: ${userId}, vibe: ${vibeType}, session: ${sessionId}`,
      { timestamp, ttlMinutes },
    );

    const key = `rate_limit:${sessionId}:${userId}:${vibeType}`;
    const ttlSeconds = ttlMinutes * 60;
    await this.redisClient.setEx(key, ttlSeconds, timestamp.toString());

    log.info(
      `[RedisStore] Rate limit set for user ${userId}, vibe ${vibeType}, session ${sessionId} with TTL ${ttlMinutes} minutes`,
    );
  }

  async getUserLastVibeTime(
    sessionId: string,
    userId: string,
    vibeType: VibeType,
  ): Promise<number | null> {
    log.debug(
      `[RedisStore] Checking rate limit for user: ${userId}, vibe: ${vibeType}, session: ${sessionId}`,
    );

    const key = `rate_limit:${sessionId}:${userId}:${vibeType}`;
    const data = await this.redisClient.get(key);

    if (data) {
      const timestamp = parseInt(data, 10);
      log.debug(
        `[RedisStore] Rate limit found for user ${userId}, vibe ${vibeType}, session ${sessionId}`,
        { timestamp },
      );
      return timestamp;
    } else {
      log.debug(
        `[RedisStore] No rate limit found for user ${userId}, vibe ${vibeType}, session ${sessionId}`,
      );
      return null;
    }
  }

  async recordParticipantPing(
    sessionId: string,
    userId: string,
  ): Promise<void> {
    log.debug(
      `[RedisStore] Recording ping for user: ${userId} in session: ${sessionId}`,
    );

    const key = `participants:${sessionId}`;
    const timestamp = Date.now().toString();

    // Set the user's last ping timestamp with 30 second expiry (fail-safe)
    await this.redisClient.hSet(key, userId, timestamp);
    await this.redisClient.expire(key, 30); // 30 second expiry to clean up inactive sessions

    log.info(
      `[RedisStore] Ping recorded for user ${userId} in session ${sessionId}`,
    );
  }

  async getActiveParticipants(
    sessionId: string,
    timeoutMs: number = 20000,
  ): Promise<string[]> {
    log.debug(
      `[RedisStore] Getting active participants for session: ${sessionId}`,
    );

    const key = `participants:${sessionId}`;
    const participants = await this.redisClient.hGetAll(key);

    if (!participants) {
      log.debug(`[RedisStore] No participants found for session ${sessionId}`);
      return [];
    }

    const now = Date.now();
    const activeParticipants: string[] = [];

    // Filter participants who have pinged within the timeout period
    for (const [userId, timestampStr] of Object.entries(participants)) {
      const timestamp = parseInt(timestampStr, 10);
      if (now - timestamp <= timeoutMs) {
        activeParticipants.push(userId);
      }
    }

    log.info(
      `[RedisStore] Found ${activeParticipants.length} active participants for session ${sessionId}`,
    );
    return activeParticipants;
  }

  async getActiveParticipantCount(
    sessionId: string,
    timeoutMs: number = 20000,
  ): Promise<number> {
    const activeParticipants = await this.getActiveParticipants(
      sessionId,
      timeoutMs,
    );
    return activeParticipants.length;
  }
}

// Store interface
interface Store {
  setSession(sessionId: string, session: Session): Promise<void>;
  getSession(sessionId: string): Promise<Session | null>;
  addVibeEvent(event: VibeEvent): Promise<void>;
  getVibeEvents(sessionId: string): Promise<VibeEvent[]>;
  getVibeStats(sessionId: string): Promise<VibeStats>;
  setUserRateLimit(
    sessionId: string,
    userId: string,
    vibeType: VibeType,
    timestamp: number,
    ttlMinutes: number,
  ): Promise<void>;
  getUserLastVibeTime(
    sessionId: string,
    userId: string,
    vibeType: VibeType,
  ): Promise<number | null>;
  recordParticipantPing(sessionId: string, userId: string): Promise<void>;
  getActiveParticipants(
    sessionId: string,
    timeoutMs?: number,
  ): Promise<string[]>;
  getActiveParticipantCount(
    sessionId: string,
    timeoutMs?: number,
  ): Promise<number>;
}

async function getStore(): Promise<Store> {
  const redisClient = await getRedisClient();
  log.info('[Store] Using Redis store for session persistence');
  return new RedisStore(redisClient);
}

export class SessionManager {
  static async createSession(sessionId: string): Promise<Session> {
    log.info(`[SessionManager] Creating new session: ${sessionId}`);

    const session: Session = {
      id: sessionId,
      createdAt: Date.now(),
      isActive: true,
      participantCount: 0,
    };

    const sessionStore = await getStore();
    await sessionStore.setSession(sessionId, session);
    log.info(`[SessionManager] Session created successfully: ${sessionId}`);
    return session;
  }

  static async getSession(sessionId: string): Promise<Session | null> {
    log.debug(`[SessionManager] Getting session: ${sessionId}`);
    const sessionStore = await getStore();
    const session = await sessionStore.getSession(sessionId);

    if (session) {
      log.debug(`[SessionManager] Session ${sessionId} retrieved successfully`);
    } else {
      log.warn(`[SessionManager] Session ${sessionId} not found in manager`);
    }

    return session;
  }

  static async addVibeEvent(event: VibeEvent): Promise<void> {
    const sessionStore = await getStore();
    await sessionStore.addVibeEvent(event);
  }

  static async getSessionData(sessionId: string): Promise<SessionData | null> {
    log.debug(`[SessionManager] Getting session data: ${sessionId}`);

    const sessionStore = await getStore();
    const session = await sessionStore.getSession(sessionId);
    if (!session) {
      log.warn(
        `[SessionManager] Cannot get session data - session ${sessionId} does not exist`,
      );
      return null;
    }

    const stats = await sessionStore.getVibeStats(sessionId);
    const recentEvents = await sessionStore.getVibeEvents(sessionId);

    // Get active participant count based on recent pings (20 seconds timeout)
    const activeParticipantCount = await sessionStore.getActiveParticipantCount(
      sessionId,
      20000,
    );

    // Update session with current active participant count
    const updatedSession = {
      ...session,
      participantCount: activeParticipantCount,
    };

    const sessionData = {
      session: updatedSession,
      stats,
      recentEvents: recentEvents.slice(-50), // Keep only last 50 events
    };

    log.info(`[SessionManager] Session data retrieved for ${sessionId}`, {
      participantCount: activeParticipantCount,
      totalVibes: stats['thumbs-up'] + stats.confused + stats.sleepy,
      eventsCount: recentEvents.length,
    });

    return sessionData;
  }

  static async updateParticipantCount(
    sessionId: string,
    count: number,
  ): Promise<void> {
    const sessionStore = await getStore();
    const session = await sessionStore.getSession(sessionId);
    if (session) {
      session.participantCount = count;
      await sessionStore.setSession(sessionId, session);
    }
  }

  static async deleteSession(sessionId: string): Promise<void> {
    const sessionStore = await getStore();
    await sessionStore.setSession(sessionId, {
      id: sessionId,
      createdAt: Date.now(),
      isActive: false,
      participantCount: 0,
    });
  }

  static async checkUserRateLimit(
    sessionId: string,
    userId: string,
    vibeType: VibeType,
    rateLimitMinutes: number,
  ): Promise<{ isAllowed: boolean; timeRemaining?: number }> {
    log.debug(
      `[SessionManager] Checking rate limit for user: ${userId}, vibe: ${vibeType}, session: ${sessionId}`,
      { rateLimitMinutes },
    );
    const sessionStore = await getStore();
    const lastVibeTime = await sessionStore.getUserLastVibeTime(
      sessionId,
      userId,
      vibeType,
    );
    if (!lastVibeTime) {
      log.debug(
        `[SessionManager] No previous vibe found for user ${userId}, vibe ${vibeType}, session ${sessionId} - allowing vibe`,
      );
      return { isAllowed: true };
    }
    const now = Date.now();
    const timeSinceLastVibe = now - lastVibeTime;
    const rateLimitMs = rateLimitMinutes * 60 * 1000;
    if (timeSinceLastVibe >= rateLimitMs) {
      log.debug(
        `[SessionManager] Rate limit passed for user ${userId}, vibe ${vibeType}, session ${sessionId}`,
        { timeSinceLastVibe, rateLimitMs },
      );
      return { isAllowed: true };
    }
    const timeRemaining = Math.ceil((rateLimitMs - timeSinceLastVibe) / 1000);
    log.warn(
      `[SessionManager] Rate limit active for user ${userId}, vibe ${vibeType}, session ${sessionId}`,
      { timeSinceLastVibe, rateLimitMs, timeRemaining },
    );
    return { isAllowed: false, timeRemaining };
  }

  static async setUserRateLimit(
    sessionId: string,
    userId: string,
    vibeType: VibeType,
    rateLimitMinutes: number,
  ): Promise<void> {
    log.debug(
      `[SessionManager] Setting rate limit for user: ${userId}, vibe: ${vibeType}, session: ${sessionId}`,
      { rateLimitMinutes },
    );
    const sessionStore = await getStore();
    const now = Date.now();
    await sessionStore.setUserRateLimit(
      sessionId,
      userId,
      vibeType,
      now,
      rateLimitMinutes,
    );
    log.info(
      `[SessionManager] Rate limit set for user ${userId}, vibe ${vibeType}, session ${sessionId} for ${rateLimitMinutes} minutes`,
    );
  }

  static async recordParticipantPing(
    sessionId: string,
    userId: string,
  ): Promise<void> {
    log.debug(
      `[SessionManager] Recording ping for user: ${userId} in session: ${sessionId}`,
    );
    const sessionStore = await getStore();
    await sessionStore.recordParticipantPing(sessionId, userId);
    log.info(
      `[SessionManager] Ping recorded for user ${userId} in session ${sessionId}`,
    );
  }

  static async getActiveParticipantCount(sessionId: string): Promise<number> {
    log.debug(
      `[SessionManager] Getting active participant count for session: ${sessionId}`,
    );
    const sessionStore = await getStore();
    const count = await sessionStore.getActiveParticipantCount(
      sessionId,
      20000,
    );
    log.info(
      `[SessionManager] Active participant count for session ${sessionId}: ${count}`,
    );
    return count;
  }
}
