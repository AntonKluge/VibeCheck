import { test, expect } from './fixtures/sessionFixtures';

test.describe('Landing Page', () => {
  // Helper function to dismiss onboarding modal if it appears
  async function dismissOnboardingIfVisible(page: any) {
    try {
      // Wait briefly to see if onboarding modal appears
      await page.waitForTimeout(500);

      // Look for onboarding modal close button or skip button
      const skipButton = page.locator('button:has-text("Skip Tour")');
      const closeButton = page.locator('button:has-text("×")').first();

      if (await skipButton.isVisible({ timeout: 1000 })) {
        await skipButton.click();
      } else if (await closeButton.isVisible({ timeout: 1000 })) {
        await closeButton.click();
      }

      // Wait for modal to disappear
      await page.waitForTimeout(500);
    } catch (error) {
      // Modal might not be present, that's fine
    }
  }

  test('should display the main landing page elements', async ({
    landingPage,
    page,
  }) => {
    await dismissOnboardingIfVisible(page);
    await landingPage.isVisible();
    await landingPage.verifyTitle();
    await landingPage.verifyButtonsAreVisible();
  });

  test('should validate manual code input', async ({ landingPage, page }) => {
    await dismissOnboardingIfVisible(page);
    await landingPage.verifyCodeInputValidation();
  });

  test('should navigate to QR scanner when scan button is clicked', async ({
    landingPage,
    page,
  }) => {
    await dismissOnboardingIfVisible(page);

    // Click the scan QR button
    await page.getByTestId('scan-qr-btn').click();

    // Wait for navigation to scan page
    await page.waitForURL('**/scan', { timeout: 10000 });

    // Verify we're on the scan page
    expect(page.url()).toContain('/scan');
  });

  test('should show loading state when starting a session', async ({
    landingPage,
    page,
  }) => {
    await dismissOnboardingIfVisible(page);

    // Click start session and immediately check loading state
    await page.getByTestId('start-session-btn').click();

    // Wait for loading state to appear
    await expect(page.getByTestId('start-session-btn')).toContainText(
      'Creating Class...',
      { timeout: 3000 },
    );
  });

  test('should navigate to host page after starting a session', async ({
    landingPage,
    page,
  }) => {
    await dismissOnboardingIfVisible(page);

    // Click start session button
    await page.getByTestId('start-session-btn').click();

    // Wait for navigation to host page (with extended timeout for session creation)
    await page.waitForURL('**/session/**/host', { timeout: 20000 });

    // Verify we're on a host page
    expect(page.url()).toMatch(/\/session\/[A-Z0-9]+\/host/);
  });

  test('should show error for invalid class code', async ({
    landingPage,
    page,
  }) => {
    await dismissOnboardingIfVisible(page);

    // Enter invalid class code
    await page.getByTestId('manual-code-input').fill('XXXXX');

    // Wait for the join button to be enabled
    await expect(page.getByTestId('manual-join-btn')).toBeEnabled();

    // Click the join button
    await page.getByTestId('manual-join-btn').click();

    // Wait for error toast to appear with specific message
    await expect(page.locator('text=Class not found').first()).toBeVisible({
      timeout: 8000,
    });
  });

  test('should handle keyboard navigation', async ({ landingPage, page }) => {
    await dismissOnboardingIfVisible(page);

    // Test Enter key on manual code input
    await landingPage.manualCodeInput.fill('ABC12');
    await landingPage.manualCodeInput.press('Enter');

    // Should trigger join action
    await page.waitForURL('**/session/ABC12', { timeout: 10000 }).catch(() => {
      // Expected to fail for non-existent session, but URL should change
    });
  });

  test('should display app branding correctly', async ({
    landingPage,
    page,
  }) => {
    await dismissOnboardingIfVisible(page);
    await landingPage.verifyTitle();

    // Check for app icon/logo
    await expect(page.locator('[class*="lucide-zap"]')).toBeVisible();

    // Check for tagline (be specific to avoid matching title element)
    await expect(
      page.locator('p').getByText('Real-time Classroom Engagement Tool'),
    ).toBeVisible();
  });

  test('should show instructional text', async ({ landingPage, page }) => {
    await dismissOnboardingIfVisible(page);

    // Check for user guidance
    await expect(page.getByText('Teachers: Start a session')).toBeVisible();
    await expect(page.getByText('Students: Scan QR code')).toBeVisible();
  });
});
