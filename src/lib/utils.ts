import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';

export function generateSessionId(): string {
  // Generate a 5-character alphanumeric code
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateUserId(): string {
  return uuidv4();
}

// Cookie-based session management
const SESSION_COOKIE_NAME = 'vibecheck_session_id';
const SESSION_DURATION_HOURS = 1;

/**
 * Get an existing session ID from cookies or create a new one
 * This ensures the same session persists across tabs and page refreshes for 1 hour
 */
export function getOrCreateSessionId(): string {
  // Check if we're in the browser environment
  if (typeof window === 'undefined') {
    // Server-side: generate a new session ID (will be set on client)
    return generateUserId();
  }

  // Try to get existing session from cookie
  const existingSession = getCookie(SESSION_COOKIE_NAME);

  if (existingSession) {
    return existingSession;
  }

  // Create new session ID and store in cookie
  const newSessionId = generateUserId();
  setSessionCookie(newSessionId);

  return newSessionId;
}

/**
 * Set the session cookie with 1-hour expiration
 */
function setSessionCookie(sessionId: string): void {
  if (typeof window === 'undefined') {
    return; // Can't set cookies on server side in this context
  }

  const expirationDate = new Date();
  expirationDate.setHours(expirationDate.getHours() + SESSION_DURATION_HOURS);

  // Set cookie with SameSite=Lax for cross-tab sharing
  document.cookie = `${SESSION_COOKIE_NAME}=${sessionId}; expires=${expirationDate.toUTCString()}; path=/; SameSite=Lax`;
}

/**
 * Get a cookie value by name
 */
function getCookie(name: string): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const nameEQ = name + '=';
  const ca = document.cookie.split(';');

  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') {
      c = c.substring(1, c.length);
    }
    if (c.indexOf(nameEQ) === 0) {
      return c.substring(nameEQ.length, c.length);
    }
  }

  return null;
}

/**
 * Clear the session cookie (for logout/reset functionality)
 */
export function clearSessionCookie(): void {
  if (typeof window === 'undefined') {
    return;
  }

  document.cookie = `${SESSION_COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

// Get the base URL dynamically
function getBaseUrl(): string {
  // In production, use environment variable if available
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }

  // In browser, use current window location
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.host}`;
  }

  // Server-side fallback
  return 'http://localhost:3000';
}

export async function generateQRCode(sessionId: string): Promise<string> {
  const url = `${getBaseUrl()}/session/${sessionId}`;
  return await QRCode.toDataURL(url);
}

export function getSessionUrl(sessionId: string): string {
  return `${getBaseUrl()}/session/${sessionId}`;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
