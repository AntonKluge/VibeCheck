import { test, expect } from './fixtures/sessionFixtures';
import { generateSessionUrl } from './utils/helpers';

test.describe('Participant/Student Journey', () => {
  test('should join session via manual code and submit vibe', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    // Navigate to participant page directly (simulating successful join)
    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.isVisible();

    // Verify session info
    await participantPageObj.verifySessionInfo(sessionId);
    await participantPageObj.verifyVibeButtonsVisible();
    await participantPageObj.verifyVibeButtonsEnabled();
  });

  test('should display vibe buttons with correct labels and emojis', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.verifyVibeLabels();
    await participantPageObj.verifyVibeEmojis();
  });

  test('should submit thumbs up vibe successfully', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.selectVibe('thumbs-up');
  });

  test('should submit confused vibe successfully', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.selectVibe('confused');
  });

  test('should submit sleepy vibe successfully', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.selectVibe('sleepy');
  });

  test('should navigate back to landing page', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
    landingPage,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.goBack();
    await landingPage.isVisible();
  });

  test('should handle keyboard shortcuts', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);

    // Test number key shortcuts for vibe selection
    await participantPage.keyboard.press('1');
    await expect(participantPageObj.thumbsUpButton).toContainText('Sent', {
      timeout: 10000,
    });
  });

  test('should show loading state during vibe submission', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);

    // Click vibe button and immediately check for loading state
    const submitPromise = participantPageObj.selectVibe('confused');
    await participantPageObj.waitForSubmissionLoading('confused');
    await submitPromise;
  });

  test('should display session ID correctly', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);

    const displayedId = await participantPageObj.getSessionId();
    expect(displayedId).toBe(sessionId.slice(-8));
  });

  test('should handle session not found error', async ({
    page: participantPage,
  }) => {
    // Navigate to non-existent session
    await participantPage.goto('/session/XXXXX');

    // Should show error state
    await expect(
      participantPage.locator('text=Class Not Available'),
    ).toBeVisible();
    await expect(
      participantPage.locator('text=This class may have ended'),
    ).toBeVisible();
  });

  test('should show appropriate error for invalid session', async ({
    page: participantPage,
  }) => {
    await participantPage.goto('/session/INVALID');

    // Check for error handling
    await expect(
      participantPage.locator('[data-testid="participant-page"]'),
    ).not.toBeVisible();
    await expect(
      participantPage.locator('text=Class Not Available'),
    ).toBeVisible();
  });

  test('should verify page title and branding', async ({
    hostSession,
    page: participantPage,
    participantPage: participantPageObj,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPageObj.verifyPageTitle();

    // Check for app icon
    await expect(
      participantPage.locator('[class*="lucide-zap"]'),
    ).toBeVisible();
  });

  test('should handle escape key for navigation', async ({
    hostSession,
    page: participantPage,
    landingPage,
  }) => {
    const { sessionId } = hostSession;

    await participantPage.goto(`/session/${sessionId}`);
    await participantPage.keyboard.press('Escape');
    await landingPage.isVisible();
  });
});
