import { Page, Locator, expect } from '@playwright/test';

export class HostPage {
  readonly page: Page;
  readonly backButton: Locator;
  readonly showQRButton: Locator;
  readonly refreshButton: Locator;
  readonly togglePollingButton: Locator;
  readonly shareCodeButton: Locator;
  readonly vibeHeatmap: Locator;
  readonly sessionIdDisplay: Locator;
  readonly sessionDetails: Locator;
  readonly statusSection: Locator;
  readonly noParticipantsStatus: Locator;

  constructor(page: Page) {
    this.page = page;
    this.backButton = page.getByTestId('back-btn');
    this.showQRButton = page.getByTestId('show-qr-btn');
    this.refreshButton = page.getByTestId('refresh-btn');
    this.togglePollingButton = page.getByTestId('toggle-polling-btn');
    this.shareCodeButton = page.getByTestId('share-code-btn');
    this.vibeHeatmap = page.getByTestId('vibe-heatmap');
    this.sessionIdDisplay = page.getByTestId('session-id');
    this.sessionDetails = page.getByTestId('session-details');
    this.statusSection = page.getByTestId('status-section');
    this.noParticipantsStatus = page.getByTestId('no-participants-status');
  }

  async isVisible() {
    await expect(this.page.getByTestId('host-page')).toBeVisible();
  }

  async goBack() {
    await this.backButton.click();
    await this.page.waitForURL('/');
  }

  async showQRCode() {
    await this.showQRButton.click();
    // Wait for QR modal to appear
    await expect(this.page.getByTestId('qr-code-modal')).toBeVisible();
  }

  async refreshData() {
    await this.refreshButton.click();
    // You might want to wait for some indication that data has been refreshed
  }

  async togglePolling() {
    await this.togglePollingButton.click();
    // Check if polling status changes (pause/play icon)
  }

  async shareCodeWhenEmpty() {
    await this.shareCodeButton.click();
    await expect(this.page.getByTestId('qr-code-modal')).toBeVisible();
  }

  async getSessionId(): Promise<string> {
    return (await this.sessionIdDisplay.textContent()) || '';
  }

  async verifySessionInfo() {
    await expect(this.sessionIdDisplay).toBeVisible();
    await expect(this.sessionDetails).toBeVisible();

    const sessionId = await this.getSessionId();
    expect(sessionId).toMatch(/^[A-Z0-9]{5}$/);
  }

  async verifyHeatmapVisible() {
    await expect(this.vibeHeatmap).toBeVisible();
  }

  async verifyNoParticipantsState() {
    await expect(this.noParticipantsStatus).toBeVisible();
    await expect(this.noParticipantsStatus).toContainText('Ready to start!');
    await expect(this.shareCodeButton).toBeVisible();
  }

  async verifyControlsVisible() {
    await expect(this.backButton).toBeVisible();
    await expect(this.showQRButton).toBeVisible();
    await expect(this.refreshButton).toBeVisible();
    await expect(this.togglePollingButton).toBeVisible();
  }

  async waitForParticipantCount(expectedCount: number) {
    // Wait for participant count to update
    await expect(this.statusSection).toContainText(`${expectedCount} active`);
  }

  async verifySessionTitle() {
    await expect(this.page.locator('h1')).toContainText('Session');
  }
}
