import { test, expect } from './fixtures/sessionFixtures';

test.describe('Host/Teacher Journey', () => {
  test('should create a new session and display host dashboard', async ({
    hostSession,
  }) => {
    const { hostPage, sessionId } = hostSession;

    await hostPage.verifySessionInfo();
    await hostPage.verifyHeatmapVisible();
    await hostPage.verifyControlsVisible();
    await hostPage.verifyNoParticipantsState();

    // Verify session ID format
    expect(sessionId).toMatch(/^[A-Z0-9]{5}$/);
  });

  test('should display and interact with QR code modal', async ({
    hostSession,
    qrCodeModal,
  }) => {
    const { hostPage, sessionId } = hostSession;

    await hostPage.showQRCode();
    await qrCodeModal.isVisible();
    await qrCodeModal.verifyModalStructure();
    await qrCodeModal.verifySessionCode(sessionId);
    await qrCodeModal.verifyQRCodeLoaded();
    await qrCodeModal.verifyInstructionalText();
  });

  test('should copy session code and link', async ({
    hostSession,
    qrCodeModal,
  }) => {
    const { hostPage } = hostSession;

    await hostPage.showQRCode();
    await qrCodeModal.copySessionCode();
    await qrCodeModal.copySessionLink();
  });

  test('should close QR modal with different methods', async ({
    hostSession,
    qrCodeModal,
  }) => {
    const { hostPage } = hostSession;

    // Test close button
    await hostPage.showQRCode();
    await qrCodeModal.close();

    // Test escape key
    await hostPage.showQRCode();
    await qrCodeModal.closeByEscapeKey();

    // Test backdrop click
    await hostPage.showQRCode();
    await qrCodeModal.closeByClickingBackdrop();
  });

  test('should refresh session data', async ({ hostSession }) => {
    const { hostPage } = hostSession;

    await hostPage.refreshData();
    // Verify data refresh (this would depend on your implementation)
    await hostPage.verifyHeatmapVisible();
  });

  test('should toggle polling controls', async ({ hostSession, page }) => {
    const { hostPage } = hostSession;

    await hostPage.togglePolling();

    // Check for polling paused indicator
    await expect(page.getByText('Auto-refresh paused')).toBeVisible();

    // Toggle back
    await hostPage.togglePolling();
    await expect(page.getByText('Auto-refresh paused')).not.toBeVisible();
  });

  test('should navigate back to landing page', async ({
    hostSession,
    landingPage,
  }) => {
    const { hostPage } = hostSession;

    await hostPage.goBack();
    await landingPage.isVisible();
  });

  test('should handle keyboard shortcuts', async ({
    hostSession,
    page,
    qrCodeModal,
  }) => {
    const { hostPage } = hostSession;

    // Test 'q' key for QR code
    await page.keyboard.press('q');
    await qrCodeModal.isVisible();

    // Test Escape to close
    await page.keyboard.press('Escape');
    await expect(qrCodeModal.modal).not.toBeVisible();

    // Test 'r' key for refresh
    await page.keyboard.press('r');

    // Test Space for pause/resume
    await page.keyboard.press(' ');
    await expect(page.getByText('Auto-refresh paused')).toBeVisible();
  });

  test('should display connection status indicators', async ({
    hostSession,
    page,
  }) => {
    const { hostPage } = hostSession;

    // Check for connection status indicator
    await expect(page.locator('[title*="Connection:"]')).toBeVisible();

    // Check for host mode indicator
    await expect(page.getByText('Host')).toBeVisible();
  });

  test('should handle empty state when no participants', async ({
    hostSession,
  }) => {
    const { hostPage } = hostSession;

    await hostPage.verifyNoParticipantsState();

    // Should show share code button in empty state
    await hostPage.shareCodeWhenEmpty();
    await expect(hostPage.page.getByTestId('qr-code-modal')).toBeVisible();
  });

  test('should display session metadata correctly', async ({
    hostSession,
    page,
  }) => {
    const { hostPage, sessionId } = hostSession;

    await hostPage.verifySessionTitle();

    // Check session ID display
    const displayedId = await hostPage.getSessionId();
    expect(displayedId).toBe(sessionId);

    // Check timestamp or creation info if available
    await expect(page.getByTestId('session-details')).toBeVisible();
  });
});
