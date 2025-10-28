/**
 * Cookie utilities for managing user preferences and state
 */

export interface CookieOptions {
  expires?: number; // Days until expiration
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
}

/**
 * Set a cookie value
 */
export function setCookie(
  name: string,
  value: string,
  options: CookieOptions = {},
): void {
  if (typeof document === 'undefined') return; // SSR safety

  const {
    expires = 365, // Default to 1 year
    path = '/',
    domain,
    secure = window.location.protocol === 'https:',
    sameSite = 'lax',
  } = options;

  let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  if (expires) {
    const date = new Date();
    date.setTime(date.getTime() + expires * 24 * 60 * 60 * 1000);
    cookieString += `; expires=${date.toUTCString()}`;
  }

  cookieString += `; path=${path}`;

  if (domain) {
    cookieString += `; domain=${domain}`;
  }

  if (secure) {
    cookieString += `; secure`;
  }

  cookieString += `; samesite=${sameSite}`;

  document.cookie = cookieString;
}

/**
 * Get a cookie value
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null; // SSR safety

  const nameEQ = encodeURIComponent(name) + '=';
  const cookies = document.cookie.split(';');

  for (const cookie of cookies) {
    const c = cookie.trim();
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length));
    }
  }

  return null;
}

/**
 * Remove a cookie
 */
export function removeCookie(name: string, path: string = '/'): void {
  if (typeof document === 'undefined') return; // SSR safety

  setCookie(name, '', { expires: -1, path });
}

/**
 * Check if cookies are enabled
 */
export function areCookiesEnabled(): boolean {
  if (typeof document === 'undefined') return false; // SSR safety

  try {
    setCookie('test', 'test', { expires: 1 });
    const result = getCookie('test') === 'test';
    removeCookie('test');
    return result;
  } catch {
    return false;
  }
}

// App-specific cookie constants
export const COOKIE_NAMES = {
  FIRST_TIME_POPUP_SHOWN: 'vibecheck_first_time_shown',
  USER_PREFERENCES: 'vibecheck_preferences',
} as const;

/**
 * Check if first time popup has been shown
 */
export function hasSeenFirstTimePopup(): boolean {
  return getCookie(COOKIE_NAMES.FIRST_TIME_POPUP_SHOWN) === 'true';
}

/**
 * Mark first time popup as shown
 */
export function markFirstTimePopupShown(): void {
  setCookie(COOKIE_NAMES.FIRST_TIME_POPUP_SHOWN, 'true', { expires: 365 });
}
