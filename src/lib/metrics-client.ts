'use client';

import { log } from './logger';

interface MetricsEventData {
  event: string | object;
  metadata?: Record<string, unknown>;
}

export class MetricsClient {
  private static sessionId: string | null = null;
  private static userId: string | null = null;

  /**
   * Detect device information
   */
  private static getDeviceInfo(): {
    deviceType: 'mobile' | 'desktop';
    screenSize: string;
    browser: string;
  } {
    if (typeof window === 'undefined') {
      return {
        deviceType: 'desktop',
        screenSize: 'unknown',
        browser: 'unknown',
      };
    }

    // Check for touch support and screen size
    const isTouchDevice =
      'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;
    const isMobileUserAgent =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      );

    const deviceType: 'mobile' | 'desktop' =
      (isTouchDevice && isSmallScreen) || isMobileUserAgent
        ? 'mobile'
        : 'desktop';
    const screenSize = `${window.innerWidth}x${window.innerHeight}`;

    // Get basic browser info from user agent
    const userAgent = navigator.userAgent;
    let browser = 'unknown';
    if (userAgent.includes('Chrome')) browser = 'chrome';
    else if (userAgent.includes('Firefox')) browser = 'firefox';
    else if (userAgent.includes('Safari')) browser = 'safari';
    else if (userAgent.includes('Edge')) browser = 'edge';

    return {
      deviceType,
      screenSize,
      browser,
    };
  }

  /**
   * Get just the device type for backwards compatibility
   */
  private static getDeviceType(): 'mobile' | 'desktop' {
    return this.getDeviceInfo().deviceType;
  }

  /**
   * Initialize metrics client with session and user context
   */
  static initialize(sessionId: string, userId: string) {
    this.sessionId = sessionId;
    this.userId = userId;
    log.debug('[MetricsClient] Initialized', { sessionId, userId });
  }

  /**
   * Log a metrics event
   */
  static async logEvent(eventData: MetricsEventData): Promise<void> {
    if (!this.sessionId || !this.userId) {
      log.warn('[MetricsClient] Cannot log event - not initialized', {
        event:
          typeof eventData.event === 'object'
            ? JSON.stringify(eventData.event)
            : eventData.event,
        metadata: eventData.metadata,
      });
      return;
    }

    try {
      const response = await fetch('/api/metrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          userId: this.userId,
          event: eventData.event,
          metadata: eventData.metadata,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      log.debug('[MetricsClient] Event logged successfully', {
        event:
          typeof eventData.event === 'object'
            ? JSON.stringify(eventData.event)
            : eventData.event,
        metadata: eventData.metadata,
      });
    } catch (error) {
      log.error('[MetricsClient] Failed to log event', {
        error: String(error),
        event:
          typeof eventData.event === 'object'
            ? JSON.stringify(eventData.event)
            : eventData.event,
        metadata: eventData.metadata,
      });
    }
  }

  /**
   * Log voting events
   */
  static async logVote(
    vibeType: string,
    method: 'button' | 'keyboard' | 'tab',
  ): Promise<void> {
    await this.logEvent({
      event: 'vote',
      metadata: {
        vibeType,
        method,
      },
    });
  }

  /**
   * Log session join events
   */
  static async logSessionJoin(
    joinMethod: 'qr' | 'code',
    sessionId?: string,
  ): Promise<void> {
    const deviceInfo = this.getDeviceInfo();
    await this.logEvent({
      event: 'session_join',
      metadata: {
        joinMethod,
        sessionId: sessionId || this.sessionId,
        ...deviceInfo,
      },
    });
  }

  /**
   * Log help menu interactions
   */
  static async logHelpMenuOpen(): Promise<void> {
    await this.logEvent({
      event: 'help_menu_open',
    });
  }

  static async logHelpMenuClick(
    topicId: string,
    topicTitle: string,
  ): Promise<void> {
    await this.logEvent({
      event: 'help_menu_click',
      metadata: {
        topicId,
        topicTitle,
      },
    });
  }

  /**
   * Log how many participants are in the session
   */
  static async logParticipantCount(count: number): Promise<void> {
    await this.logEvent({
      event: 'participant_count',
      metadata: { count },
    });
  }

  /**
   * Log online/offline events
   */
  static async logOnlineStatus(isOnline: boolean): Promise<void> {
    await this.logEvent({
      event: isOnline ? 'went_online' : 'went_offline',
      metadata: {
        connectionType:
          (navigator as Navigator & { connection?: { effectiveType?: string } })
            .connection?.effectiveType || 'unknown',
      },
    });
  }

  /**
   * Log general page events
   */
  static async logPageView(pageName: string, url?: string): Promise<void> {
    await this.logEvent({
      event: 'page_view',
      metadata: {
        pageName,
        url: url || window.location.href,
      },
    });
  }

  /**
   * Log app/session start
   */
  static async logAppStart(): Promise<void> {
    const deviceInfo = this.getDeviceInfo();
    await this.logEvent({
      event: 'app_start',
      metadata: {
        ...deviceInfo,
      },
    });
  }

  /**
   * Log session leave/app close
   */
  static async logSessionLeave(
    reason: 'navigation' | 'close' | 'refresh' = 'navigation',
  ): Promise<void> {
    await this.logEvent({
      event: 'session_leave',
      metadata: {
        reason,
      },
    });
  }

  /**
   * Get current session context
   */
  static getContext(): { sessionId: string | null; userId: string | null } {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
    };
  }

  /**
   * Clear session context (for logout/session end)
   */
  static clear(): void {
    this.sessionId = null;
    this.userId = null;
    log.debug('[MetricsClient] Context cleared');
  }
}

/**
 * Setup online/offline detection and logging
 */
export function setupOnlineMetrics() {
  if (typeof window === 'undefined') return () => {};

  const handleOnline = () => {
    MetricsClient.logOnlineStatus(true);
  };

  const handleOffline = () => {
    MetricsClient.logOnlineStatus(false);
  };

  // Set up event listeners
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

/**
 * Hook for keyboard event metrics
 */
export function useKeyboardMetrics() {
  return {
    logKeyboardVote: (vibeType: string) => {
      MetricsClient.logVote(vibeType, 'keyboard');
    },
    logTabVote: (vibeType: string) => {
      MetricsClient.logVote(vibeType, 'tab');
    },
  };
}
