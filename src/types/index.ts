export type VibeType = 'thumbs-up' | 'confused' | 'sleepy';

export interface VibeEvent {
  id: string;
  sessionId: string;
  userId: string;
  vibeType: VibeType;
  timestamp: number;
}

export interface Session {
  id: string;
  createdAt: number;
  isActive: boolean;
  participantCount: number;
}

export interface VibeStats {
  'thumbs-up': number;
  confused: number;
  sleepy: number;
}

export interface SessionData {
  session: Session;
  stats: VibeStats;
  recentEvents: VibeEvent[];
}

// P10: Constructive Error Handling Types
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ErrorCategory =
  | 'connection'
  | 'validation'
  | 'not-found'
  | 'rate-limit'
  | 'server'
  | 'user-action';

export interface ErrorContext {
  userAction?: string;
  sessionId?: string;
  timestamp?: number;
  userAgent?: string;
  url?: string;
}

export interface ErrorSolution {
  label: string;
  action: () => void;
  primary?: boolean;
  icon?: string;
}

export interface ErrorAlternative {
  title: string;
  description: string;
  action: () => void;
  icon?: string;
}

export interface UndoAction {
  id: string;
  description: string;
  action: () => void;
  timestamp: number;
  expiresAt?: number;
}

export interface ConstructiveError {
  id: string;
  title: string;
  message: string;
  severity: ErrorSeverity;
  category: ErrorCategory;
  context: ErrorContext;
  solutions: ErrorSolution[];
  alternatives?: ErrorAlternative[];
  helpUrl?: string;
  reportable?: boolean;
  retryable?: boolean;
  timestamp: number;
}

export interface ActionHistory {
  id: string;
  type: 'vibe-submission' | 'session-creation' | 'navigation';
  description: string;
  timestamp: number;
  data: unknown;
  undoable: boolean;
}
