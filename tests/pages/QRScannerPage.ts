import { Page, Locator, expect } from '@playwright/test';

export class QRScannerPage {
  readonly page: Page;
  readonly backButton: Locator;
  readonly scannerViewfinder: Locator;
  readonly cameraVideo: Locator;
  readonly pageTitle: Locator;
  readonly scannerContainer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.backButton = page.getByTestId('back-btn');
    this.scannerViewfinder = page.getByTestId('scanner-viewfinder');
    this.cameraVideo = page.getByTestId('camera-video');
    this.pageTitle = page.locator('h1').filter({ hasText: 'Scan QR Code' });
    this.scannerContainer = page.getByTestId('qr-scanner');
  }

  async isVisible() {
    await expect(this.scannerContainer).toBeVisible();
  }

  async goBack() {
    await this.backButton.click();
    await this.page.waitForURL('/');
  }

  async goBackByEscape() {
    await this.page.keyboard.press('Escape');
    await this.page.waitForURL('/');
  }

  async verifyPageStructure() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.scannerViewfinder).toBeVisible();
    await expect(this.backButton).toBeVisible();
  }

  async verifyScanningGuidance() {
    // Check for scanning tips
    await expect(this.page.locator('text=Scanning Tips')).toBeVisible();
    await expect(this.page.locator('text=Hold device steady')).toBeVisible();
    await expect(
      this.page.locator('text=Ensure entire QR code is visible'),
    ).toBeVisible();
    await expect(this.page.locator('text=Use good lighting')).toBeVisible();
  }

  async verifyCameraAccess() {
    // In a real test, you might need to grant camera permissions
    // This would depend on your browser automation setup
    await expect(this.scannerViewfinder).toBeVisible();
  }

  async waitForCameraActive() {
    // Wait for camera to become active
    // In a real scenario, you'd check for video stream
    await expect(this.cameraVideo).toBeVisible();
  }

  async simulateQRCodeScan(sessionUrl: string) {
    // In a real test environment, you might:
    // 1. Mock the QR scanner to return a specific URL
    // 2. Use a test QR code image
    // 3. Directly trigger the navigation

    // For now, we'll simulate by directly navigating
    const urlObj = new URL(sessionUrl);
    const pathParts = urlObj.pathname.split('/');
    const sessionId = pathParts[pathParts.length - 1];

    await this.page.goto(`/session/${sessionId}`);
  }

  async verifyProcessingFeedback() {
    // Check for QR processing overlay
    await expect(this.page.locator('text=QR Code Recognized!')).toBeVisible();
    await expect(this.page.locator('text=Joining class...')).toBeVisible();
  }

  async verifyCancelOption() {
    // Check if cancel option is available during processing
    await expect(this.page.locator('button:has-text("Cancel")')).toBeVisible();
  }

  async cancelProcessing() {
    await this.page.locator('button:has-text("Cancel")').click();
    await expect(this.page.locator('text=Scanning Cancelled')).toBeVisible();
  }

  async retryAfterCancel() {
    await this.page.locator('button:has-text("Try Again")').click();
    await this.waitForCameraActive();
  }

  async verifyKeyboardShortcuts() {
    // Test Space key for camera control
    await this.page.keyboard.press('Space');
    // Test Escape key for navigation
    await this.page.keyboard.press('Escape');
    await this.page.waitForURL('/');
  }
}
