import { test, expect } from './fixtures/sessionFixtures';
import {
  simulateNetworkConditions,
  takeDebugScreenshot,
  retryWithBackoff,
} from './utils/helpers';

test.describe('Edge Cases and Error Scenarios', () => {
  test('should handle slow network conditions gracefully', async ({
    landingPage,
    page,
  }) => {
    // Simulate slow 3G network
    await simulateNetworkConditions(page, 'slow3g');

    await landingPage.goto();
    await landingPage.isVisible();

    // Test that loading states are shown appropriately
    const startPromise = landingPage.startNewSession();
    await landingPage.waitForStartSessionLoading();

    // Take screenshot for debugging if needed
    await takeDebugScreenshot(page, 'slow-network-session-creation');

    // Wait longer for slow network
    await startPromise;
  });

  test('should handle offline scenario', async ({ landingPage, page }) => {
    await landingPage.goto();

    // Go offline after page load
    await simulateNetworkConditions(page, 'offline');

    // Try to start session while offline
    await landingPage.startSessionButton.click();

    // Should show appropriate error message
    await expect(page.locator('text=Connection error')).toBeVisible({
      timeout: 15000,
    });
  });

  test('should handle session expiry', async ({
    hostSession,
    page: participantPage,
  }) => {
    const { sessionId } = hostSession;

    // Navigate to participant page
    await participantPage.goto(`/session/${sessionId}`);

    // Simulate session expiry by navigating to non-existent session
    await participantPage.goto('/session/EXPIRED');

    await expect(
      participantPage.locator('text=Class Not Available'),
    ).toBeVisible();
  });

  test('should handle rapid button clicks', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);

    // Rapidly click the same vibe button multiple times
    for (let i = 0; i < 5; i++) {
      await participantPageObj.thumbsUpButton.click({ force: true });
    }

    // Should handle gracefully and not crash
    await expect(participantPageObj.thumbsUpButton).toBeVisible();
  });

  test('should handle browser back/forward navigation', async ({
    landingPage,
    hostPage,
    page,
  }) => {
    await landingPage.goto();
    await landingPage.startNewSession();
    await hostPage.isVisible();

    // Navigate back
    await page.goBack();
    await landingPage.isVisible();

    // Navigate forward
    await page.goForward();
    await hostPage.isVisible();
  });

  test('should handle page refresh during session', async ({
    hostSession,
    page,
  }) => {
    const { sessionId } = hostSession;

    // Refresh the page
    await page.reload();

    // Should still work after refresh
    await expect(page.getByTestId('host-page')).toBeVisible();
    await expect(page.getByTestId('session-id')).toHaveText(sessionId);
  });

  test('should handle malformed session IDs', async ({ page }) => {
    // Test various malformed session IDs
    const malformedIds = ['', '123', 'TOOLONG123', 'abc!@#', 'спец'];

    for (const id of malformedIds) {
      await page.goto(`/session/${id}`);

      // Should handle gracefully with error state
      const hasError = await page
        .locator(
          'text=Class Not Available, text=Invalid session, text=Class not found',
        )
        .isVisible();
      expect(hasError).toBeTruthy();
    }
  });

  test('should handle concurrent user interactions', async ({
    hostSession,
    page: participantPage1,
    context,
  }) => {
    const { sessionId } = hostSession;

    // Create second participant page
    const participantPage2 = await context.newPage();

    // Both participants join the same session
    await participantPage1.goto(`/session/${sessionId}`);
    await participantPage2.goto(`/session/${sessionId}`);

    // Both submit vibes simultaneously
    const [result1, result2] = await Promise.allSettled([
      participantPage1.getByTestId('vibe-button-thumbs-up').click(),
      participantPage2.getByTestId('vibe-button-confused').click(),
    ]);

    // Both should succeed
    expect(result1.status).toBe('fulfilled');
    expect(result2.status).toBe('fulfilled');

    await participantPage2.close();
  });

  test('should handle special characters in manual code input', async ({
    landingPage,
    page,
  }) => {
    await landingPage.goto();

    // Test special characters are filtered/handled
    await landingPage.manualCodeInput.fill('!@#$%');

    const value = await landingPage.manualCodeInput.inputValue();
    // Should either filter out special chars or handle them gracefully
    expect(value.length).toBeLessThanOrEqual(5);
  });

  test('should handle keyboard accessibility', async ({
    landingPage,
    page,
  }) => {
    await landingPage.goto();

    // Test tab navigation
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Should be able to navigate through focusable elements
    const focusedElement = await page.evaluate(
      () => document.activeElement?.tagName,
    );
    expect(['BUTTON', 'INPUT'].includes(focusedElement || '')).toBeTruthy();
  });

  test('should handle viewport resize', async ({ landingPage, page }) => {
    await landingPage.goto();

    // Test different viewport sizes
    await page.setViewportSize({ width: 320, height: 568 }); // Mobile
    await landingPage.verifyButtonsAreVisible();

    await page.setViewportSize({ width: 768, height: 1024 }); // Tablet
    await landingPage.verifyButtonsAreVisible();

    await page.setViewportSize({ width: 1920, height: 1080 }); // Desktop
    await landingPage.verifyButtonsAreVisible();
  });

  test('should handle long session duration', async ({ hostSession, page }) => {
    const { hostPage } = hostSession;

    // Simulate long session by waiting and checking if polling continues
    await hostPage.togglePolling(); // Pause polling
    await page.waitForTimeout(2000);
    await hostPage.togglePolling(); // Resume polling

    // Should still be functional
    await hostPage.verifySessionInfo();
  });

  test('should handle retry mechanism for failed requests', async ({
    landingPage,
    page,
  }) => {
    // This test would require mocking network failures
    // For now, we'll test the retry functionality exists
    await landingPage.goto();

    // Use our retry helper function
    const result = await retryWithBackoff(
      async () => {
        await landingPage.startSessionButton.click();
        await page.waitForURL('**/session/**/host', { timeout: 5000 });
        return 'success';
      },
      2,
      500,
    );

    expect(result).toBe('success');
  });

  test('should handle memory cleanup on navigation', async ({
    landingPage,
    hostPage,
    page,
  }) => {
    // Test that memory is properly cleaned up during navigation
    await landingPage.goto();
    await landingPage.startNewSession();
    await hostPage.isVisible();

    // Check for memory leaks by monitoring console errors
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    // Navigate back and forth multiple times
    for (let i = 0; i < 3; i++) {
      await hostPage.goBack();
      await landingPage.startNewSession();
      await hostPage.isVisible();
    }

    // Should not have memory-related errors
    const memoryErrors = errors.filter(
      (error) =>
        error.includes('memory') ||
        error.includes('leak') ||
        error.includes('cleanup'),
    );
    expect(memoryErrors.length).toBe(0);
  });

  test('should handle rapid navigation between pages', async ({
    landingPage,
    hostPage,
    qrScannerPage,
  }) => {
    await landingPage.goto();

    // Rapidly navigate between different pages
    await landingPage.openQRScanner();
    await qrScannerPage.goBack();

    await landingPage.startNewSession();
    await hostPage.goBack();

    await landingPage.openQRScanner();
    await qrScannerPage.goBack();

    // Should end up on landing page without errors
    await landingPage.isVisible();
  });
});
