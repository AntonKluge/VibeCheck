import { Page, Locator, expect } from '@playwright/test';

export class LandingPage {
  readonly page: Page;
  readonly startSessionButton: Locator;
  readonly scanQRButton: Locator;
  readonly manualCodeInput: Locator;
  readonly manualJoinButton: Locator;
  readonly appTitle: Locator;
  readonly appTagline: Locator;

  constructor(page: Page) {
    this.page = page;
    this.startSessionButton = page.getByTestId('start-session-btn');
    this.scanQRButton = page.getByTestId('scan-qr-btn');
    this.manualCodeInput = page.getByTestId('manual-code-input');
    this.manualJoinButton = page.getByTestId('manual-join-btn');
    this.appTitle = page.locator('h1').first();
    this.appTagline = page.locator('p').first();
  }

  async goto() {
    await this.page.goto('/');
  }

  async isVisible() {
    await expect(this.page.getByTestId('landing-page')).toBeVisible();
  }

  async startNewSession() {
    await this.startSessionButton.click({ force: true });
    // Wait for navigation to host page
    await this.page.waitForURL('**/session/**/host');
  }

  async openQRScanner() {
    await this.scanQRButton.click({ force: true });
    // Wait for navigation to scan page
    await this.page.waitForURL('**/scan');
  }

  async joinWithCode(code: string) {
    await this.manualCodeInput.fill(code);
    await this.manualJoinButton.click();
    // Wait for navigation to participant page
    await this.page.waitForURL(`**/session/${code}`);
  }

  async waitForStartSessionLoading() {
    await expect(this.startSessionButton).toContainText('Creating Class...');
  }

  async waitForJoinLoading() {
    await expect(this.manualJoinButton).toBeDisabled();
  }

  async verifyCodeInputValidation() {
    // Test that join button is disabled when code is incomplete
    await this.manualCodeInput.fill('ABC');
    await expect(this.manualJoinButton).toBeDisabled();

    // Test that join button is enabled when code is complete
    await this.manualCodeInput.fill('ABC12');
    await expect(this.manualJoinButton).toBeEnabled();
  }

  async verifyTitle() {
    await expect(this.appTitle).toBeVisible();
    await expect(this.appTitle).toContainText('VibeCheck');
  }

  async verifyButtonsAreVisible() {
    await expect(this.startSessionButton).toBeVisible();
    await expect(this.scanQRButton).toBeVisible();
    await expect(this.manualCodeInput).toBeVisible();
  }
}
