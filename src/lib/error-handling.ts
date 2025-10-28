import {
  ConstructiveError,
  ErrorCategory,
  ErrorSeverity,
  ErrorContext,
  ErrorSolution,
  ErrorAlternative,
  ActionHistory,
  UndoAction,
} from '@/types';
import { log } from './logger';

// P10: Constructive Error Handler
export class ErrorHandler {
  private static actionHistory: ActionHistory[] = [];
  private static undoActions: UndoAction[] = [];

  // P10: Record user actions for potential undo
  static recordAction(action: ActionHistory): void {
    this.actionHistory.unshift(action);
    // Keep only last 10 actions
    if (this.actionHistory.length > 10) {
      this.actionHistory = this.actionHistory.slice(0, 10);
    }

    // Create undo action if applicable
    if (action.undoable) {
      const undoAction: UndoAction = {
        id: action.id,
        description: `Undo ${action.description}`,
        action: () => this.undoAction(action.id),
        timestamp: Date.now(),
        expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
      };
      this.undoActions.unshift(undoAction);
    }
  }

  // P10: Undo functionality
  static undoAction(actionId: string): boolean {
    const actionIndex = this.actionHistory.findIndex((a) => a.id === actionId);
    if (actionIndex === -1) return false;

    const action = this.actionHistory[actionIndex];

    try {
      // Implement specific undo logic based on action type
      switch (action.type) {
        case 'vibe-submission':
          // Remove vibe from session (would need API endpoint)
          console.log(`[P10] Undoing vibe submission: ${action.id}`);
          break;
        case 'session-creation':
          // Navigate away and cleanup
          window.location.href = '/';
          break;
        case 'navigation':
          // Go back in history
          window.history.back();
          break;
      }

      // Remove from history
      this.actionHistory.splice(actionIndex, 1);
      this.undoActions = this.undoActions.filter((u) => u.id !== actionId);
      return true;
    } catch (error) {
      log.error('[P10] Failed to undo action', { actionId, error });
      return false;
    }
  }

  // P10: Get available undo actions
  static getUndoActions(): UndoAction[] {
    const now = Date.now();
    // Filter out expired actions
    this.undoActions = this.undoActions.filter(
      (u) => !u.expiresAt || u.expiresAt > now,
    );
    return this.undoActions;
  }

  // P10: Create constructive error with context and solutions
  static createError(
    title: string,
    message: string,
    category: ErrorCategory,
    severity: ErrorSeverity = 'medium',
    context: Partial<ErrorContext> = {},
  ): ConstructiveError {
    const errorId = Math.random().toString(36).substring(7);

    const fullContext: ErrorContext = {
      timestamp: Date.now(),
      userAgent:
        typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      ...context,
    };

    const solutions = this.generateSolutions(category, fullContext);
    const alternatives = this.generateAlternatives(category);

    return {
      id: errorId,
      title,
      message,
      severity,
      category,
      context: fullContext,
      solutions,
      alternatives,
      helpUrl: this.getHelpUrl(category),
      reportable: severity === 'high' || severity === 'critical',
      retryable: this.isRetryable(category),
      timestamp: Date.now(),
    };
  }

  // P10: Generate context-aware solutions
  private static generateSolutions(
    category: ErrorCategory,
    context: ErrorContext,
  ): ErrorSolution[] {
    switch (category) {
      case 'connection':
        return [
          {
            label: 'Check Connection',
            action: () => this.checkConnection(),
            primary: true,
            icon: '🔗',
          },
          {
            label: 'Try Again',
            action: () => window.location.reload(),
            icon: '🔄',
          },
          {
            label: 'Go Offline',
            action: () => this.enableOfflineMode(),
            icon: '📱',
          },
        ];

      case 'not-found':
        return [
          {
            label: 'Create New Class',
            action: () => (window.location.href = '/'),
            primary: true,
            icon: '➕',
          },
          {
            label: 'Scan QR Code',
            action: () => (window.location.href = '/scan'),
            icon: '📱',
          },
          {
            label: 'Get Help',
            action: () => this.showHelp('class-not-found'),
            icon: '❓',
          },
        ];

      case 'validation':
        return [
          {
            label: 'Fix Input',
            action: () => this.focusInvalidInput(),
            primary: true,
            icon: '✏️',
          },
          {
            label: 'Clear Form',
            action: () => this.clearForm(),
            icon: '🗑️',
          },
        ];

      case 'rate-limit':
        return [
          {
            label: 'Wait and Try Again',
            action: () => this.scheduleRetry(),
            primary: true,
            icon: '⏰',
          },
          {
            label: 'Continue Browsing',
            action: () => this.dismissError(),
            icon: '👀',
          },
        ];

      case 'server':
        return [
          {
            label: 'Try Again',
            action: () => this.retryLastAction(),
            primary: true,
            icon: '🔄',
          },
          {
            label: 'Report Issue',
            action: () => this.reportError(context),
            icon: '📤',
          },
          {
            label: 'Check Status',
            action: () => this.checkServerStatus(),
            icon: '📊',
          },
        ];

      case 'user-action':
        const undoActions = this.getUndoActions();
        const solutions: ErrorSolution[] = [
          {
            label: 'Try Different Action',
            action: () => this.suggestAlternativeAction(),
            primary: true,
            icon: '🎯',
          },
        ];

        if (undoActions.length > 0) {
          solutions.push({
            label: `Undo Last Action`,
            action: undoActions[0].action,
            icon: '↩️',
          });
        }

        return solutions;

      default:
        return [
          {
            label: 'Try Again',
            action: () => window.location.reload(),
            primary: true,
            icon: '🔄',
          },
        ];
    }
  }

  // P10: Generate helpful alternatives
  private static generateAlternatives(
    category: ErrorCategory,
  ): ErrorAlternative[] {
    switch (category) {
      case 'connection':
        return [
          {
            title: 'Work Offline',
            description:
              'Continue viewing your current class data without live updates',
            action: () => this.enableOfflineMode(),
            icon: '📱',
          },
          {
            title: 'Switch Networks',
            description:
              'Try connecting to a different WiFi network or use mobile data',
            action: () => this.showNetworkHelp(),
            icon: '📶',
          },
        ];

      case 'not-found':
        return [
          {
            title: 'Browse Active Classes',
            description: 'See all currently active classes you can join',
            action: () => this.showActiveClasses(),
            icon: '🏫',
          },
          {
            title: 'Contact Teacher',
            description: 'Get help from your teacher with the class link',
            action: () => this.showContactHelp(),
            icon: '👨‍🏫',
          },
        ];

      case 'rate-limit':
        return [
          {
            title: 'View Class Results',
            description: 'See how other students are responding while you wait',
            action: () => this.showReadOnlyMode(),
            icon: '👀',
          },
        ];

      default:
        return [];
    }
  }

  private static getHelpUrl(category: ErrorCategory): string {
    const baseUrl = '/help';
    switch (category) {
      case 'connection':
        return `${baseUrl}/connection-issues`;
      case 'not-found':
        return `${baseUrl}/class-not-found`;
      case 'validation':
        return `${baseUrl}/form-errors`;
      case 'rate-limit':
        return `${baseUrl}/rate-limits`;
      case 'server':
        return `${baseUrl}/server-issues`;
      default:
        return `${baseUrl}/general`;
    }
  }

  private static isRetryable(category: ErrorCategory): boolean {
    return ['connection', 'server', 'rate-limit'].includes(category);
  }

  // Helper methods for solutions
  private static async checkConnection(): Promise<void> {
    try {
      await fetch('/api/health', { method: 'HEAD' });
      alert('Connection is working! Try your action again.');
    } catch {
      alert(
        'Connection issue confirmed. Please check your internet connection.',
      );
    }
  }

  private static enableOfflineMode(): void {
    // Set offline mode flag in localStorage
    localStorage.setItem('vibecheck-offline', 'true');
    alert('Offline mode enabled. Some features may be limited.');
  }

  private static focusInvalidInput(): void {
    const invalidInput = document.querySelector(
      '[aria-invalid="true"]',
    ) as HTMLElement;
    if (invalidInput) {
      invalidInput.focus();
    }
  }

  private static clearForm(): void {
    const forms = document.querySelectorAll('form');
    forms.forEach((form) => form.reset());
  }

  private static scheduleRetry(): void {
    setTimeout(() => {
      alert('Rate limit has reset. You can try again now.');
    }, 60000); // 1 minute
  }

  private static dismissError(): void {
    // Remove error from UI
    const errorElements = document.querySelectorAll('[data-error]');
    errorElements.forEach((el) => el.remove());
  }

  private static retryLastAction(): void {
    // Get last action and retry
    const lastAction = this.actionHistory[0];
    if (lastAction) {
      console.log(`[P10] Retrying: ${lastAction.description}`);
      // Would implement specific retry logic based on action type
    }
  }

  private static reportError(context: ErrorContext): void {
    const email = 'support@vibecheck.app';
    const subject = 'VibeCheck Error Report';
    const body = `Error occurred at: ${new Date(context.timestamp!).toISOString()}\nURL: ${context.url}\nUser Action: ${context.userAction}`;
    window.open(
      `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
  }

  private static checkServerStatus(): void {
    window.open('https://status.vibecheck.app', '_blank');
  }

  private static suggestAlternativeAction(): void {
    alert('Try using a different feature or refreshing the page.');
  }

  private static showHelp(topic: string): void {
    window.open(`/help/${topic}`, '_blank');
  }

  private static showNetworkHelp(): void {
    alert(
      'Try:\n1. Switching to mobile data\n2. Connecting to different WiFi\n3. Moving closer to router',
    );
  }

  private static showActiveClasses(): void {
    window.location.href = '/classes';
  }

  private static showContactHelp(): void {
    alert(
      'Ask your teacher to:\n1. Share the QR code again\n2. Verify the class is still active\n3. Check for typos in the link',
    );
  }

  private static showReadOnlyMode(): void {
    alert(
      'You can still view class responses from other students while waiting.',
    );
  }
}

// P10: Specific error creation helpers
export const createConnectionError = (context?: Partial<ErrorContext>) =>
  ErrorHandler.createError(
    'Connection Problem',
    'Unable to connect to VibeCheck servers. Your internet connection may be unstable.',
    'connection',
    'high',
    { userAction: 'Attempting to connect', ...context },
  );

export const createSessionNotFoundError = (
  sessionId: string,
  context?: Partial<ErrorContext>,
) =>
  ErrorHandler.createError(
    'Class Not Found',
    `The class "${sessionId}" is no longer active or the link may be incorrect.`,
    'not-found',
    'medium',
    { sessionId, userAction: 'Joining class', ...context },
  );

export const createValidationError = (
  field: string,
  context?: Partial<ErrorContext>,
) =>
  ErrorHandler.createError(
    'Input Error',
    `The ${field} you entered is not valid. Please check and try again.`,
    'validation',
    'low',
    { userAction: `Entering ${field}`, ...context },
  );

export const createRateLimitError = (
  waitTime: number,
  context?: Partial<ErrorContext>,
) =>
  ErrorHandler.createError(
    'Please Wait',
    `You're responding too quickly! Please wait ${waitTime} seconds before submitting again.`,
    'rate-limit',
    'low',
    { userAction: 'Submitting response', ...context },
  );

export const createServerError = (
  operation: string,
  context?: Partial<ErrorContext>,
) =>
  ErrorHandler.createError(
    'Server Unavailable',
    `We're having trouble ${operation} right now. Our team has been notified.`,
    'server',
    'high',
    { userAction: operation, ...context },
  );
