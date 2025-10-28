import { Page } from '@playwright/test';

/**
 * Generate a random session ID for testing
 */
export function generateTestSessionId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Wait for element to be visible with custom timeout
 */
export async function waitForElement(
  page: Page,
  selector: string,
  timeout = 5000,
) {
  return await page.waitForSelector(selector, {
    state: 'visible',
    timeout,
  });
}

/**
 * Wait for navigation to complete
 */
export async function waitForNavigation(page: Page, expectedUrl?: string) {
  if (expectedUrl) {
    await page.waitForURL(expectedUrl);
  } else {
    await page.waitForLoadState('networkidle');
  }
}

/**
 * Take a screenshot for debugging
 */
export async function takeDebugScreenshot(page: Page, name: string) {
  await page.screenshot({
    path: `test-results/debug-${name}-${Date.now()}.png`,
    fullPage: true,
  });
}

/**
 * Check if element contains text (case insensitive)
 */
export async function elementContainsText(
  page: Page,
  selector: string,
  text: string,
): Promise<boolean> {
  try {
    const element = await page.locator(selector).first();
    const content = await element.textContent();
    return content?.toLowerCase().includes(text.toLowerCase()) || false;
  } catch {
    return false;
  }
}

/**
 * Wait for multiple elements to be visible
 */
export async function waitForElements(page: Page, selectors: string[]) {
  await Promise.all(
    selectors.map((selector) =>
      page.waitForSelector(selector, { state: 'visible' }),
    ),
  );
}

/**
 * Get current URL path
 */
export function getCurrentPath(page: Page): string {
  return new URL(page.url()).pathname;
}

/**
 * Mock camera permissions for QR scanner tests
 */
export async function mockCameraPermissions(page: Page) {
  await page.context().grantPermissions(['camera']);
}

/**
 * Simulate network conditions (slow 3G, offline, etc.)
 */
export async function simulateNetworkConditions(
  page: Page,
  condition: 'slow3g' | 'offline' | 'fast',
) {
  const conditions = {
    slow3g: {
      downloadThroughput: 50000,
      uploadThroughput: 50000,
      latency: 2000,
    },
    offline: { downloadThroughput: 0, uploadThroughput: 0, latency: 0 },
    fast: {
      downloadThroughput: 10000000,
      uploadThroughput: 10000000,
      latency: 10,
    },
  };

  await page.route('**/*', (route) => {
    if (condition === 'offline') {
      route.abort();
    } else {
      route.continue();
    }
  });

  if (condition !== 'offline') {
    await (page as any).emulateNetworkConditions(conditions[condition]);
  }
}

/**
 * Clear all localStorage and sessionStorage
 */
export async function clearBrowserStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}

/**
 * Get element bounding box for visual validation
 */
export async function getElementBounds(page: Page, selector: string) {
  return await page.locator(selector).boundingBox();
}

/**
 * Wait for loading states to complete
 */
export async function waitForNoLoadingStates(page: Page) {
  // Wait for any loading spinners or indicators to disappear
  await page.waitForFunction(
    () => {
      const loadingElements = document.querySelectorAll(
        '[class*="loading"], [class*="spinner"], [class*="animate-spin"]',
      );
      return loadingElements.length === 0;
    },
    { timeout: 10000 },
  );
}

/**
 * Generate session URL for testing
 */
export function generateSessionUrl(baseUrl: string, sessionId: string): string {
  return `${baseUrl}/session/${sessionId}`;
}

/**
 * Retry an action with exponential backoff
 */
export async function retryWithBackoff<T>(
  action: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000,
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await action();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries) {
        const delay = baseDelay * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}
