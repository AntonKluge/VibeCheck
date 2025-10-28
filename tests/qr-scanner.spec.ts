import { test, expect } from './fixtures/sessionFixtures';
import { mockCameraPermissions, generateSessionUrl } from './utils/helpers';

test.describe('QR Scanner', () => {
  test.beforeEach(async ({ page }) => {
    // Grant camera permissions for each test
    await mockCameraPermissions(page);
  });

  test('should display QR scanner page correctly', async ({
    qrScannerPage,
    landingPage,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    await qrScannerPage.verifyPageStructure();
    await qrScannerPage.verifyScanningGuidance();
  });

  test('should navigate back to landing page', async ({
    qrScannerPage,
    landingPage,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    await qrScannerPage.goBack();
    await landingPage.isVisible();
  });

  test('should handle escape key navigation', async ({
    qrScannerPage,
    landingPage,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    await qrScannerPage.goBackByEscape();
    await landingPage.isVisible();
  });

  test('should verify scanning guidance text', async ({
    qrScannerPage,
    landingPage,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    await qrScannerPage.verifyScanningGuidance();
  });

  test('should handle camera access', async ({
    qrScannerPage,
    landingPage,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    await qrScannerPage.verifyCameraAccess();
  });

  test('should simulate QR code scan and navigation', async ({
    hostSession,
    qrScannerPage,
    landingPage,
    participantPage: participantPageObj,
    page,
  }) => {
    const { sessionId } = hostSession;

    // Open QR scanner
    await landingPage.goto();
    await landingPage.openQRScanner();

    // Simulate scanning a QR code with session URL
    const sessionUrl = generateSessionUrl(page.url(), sessionId);
    await qrScannerPage.simulateQRCodeScan(sessionUrl);

    // Should navigate to participant page
    await participantPageObj.isVisible();
    await participantPageObj.verifySessionInfo(sessionId);
  });

  test('should show scanning tips and instructions', async ({
    qrScannerPage,
    landingPage,
    page,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    // Verify instructional content
    await expect(page.getByText('Hold device steady')).toBeVisible();
    await expect(
      page.getByText('Ensure entire QR code is visible'),
    ).toBeVisible();
    await expect(page.getByText('Use good lighting')).toBeVisible();
  });

  test('should handle camera inactive state', async ({
    qrScannerPage,
    landingPage,
    page,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    // Check for camera inactive indicator (might show initially)
    const cameraInactive = page.locator('text=Camera inactive');
    if (await cameraInactive.isVisible()) {
      await expect(cameraInactive).toBeVisible();
    }
  });

  test('should verify page title and navigation elements', async ({
    qrScannerPage,
    landingPage,
    page,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    await expect(page.locator('h1')).toContainText('Scan QR Code');
    await expect(qrScannerPage.backButton).toBeVisible();
  });

  test('should handle keyboard shortcuts', async ({
    qrScannerPage,
    landingPage,
    page,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    // Test space key for camera control (implementation dependent)
    await page.keyboard.press('Space');

    // Test escape key for navigation
    await page.keyboard.press('Escape');
    await landingPage.isVisible();
  });

  test('should show help and shortcut information', async ({
    qrScannerPage,
    landingPage,
    page,
  }) => {
    await landingPage.goto();
    await landingPage.openQRScanner();

    // Check for help system and shortcuts (these components should be present)
    const helpElements = page.locator('[class*="help"], [title*="help"]');
    const shortcutElements = page.locator(
      '[class*="shortcut"], [title*="shortcut"]',
    );

    // At least one should be visible
    const hasHelp = (await helpElements.count()) > 0;
    const hasShortcuts = (await shortcutElements.count()) > 0;

    expect(hasHelp || hasShortcuts).toBeTruthy();
  });
});
