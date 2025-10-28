import { Page, Locator, expect } from '@playwright/test';

export class ParticipantPage {
  readonly page: Page;
  readonly backButton: Locator;
  readonly sessionInfo: Locator;
  readonly sessionIdDisplay: Locator;
  readonly vibeButtonsContainer: Locator;
  readonly thumbsUpButton: Locator;
  readonly confusedButton: Locator;
  readonly sleepyButton: Locator;
  readonly pageTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.backButton = page.getByTestId('back-to-home-btn');
    this.sessionInfo = page.getByTestId('session-info');
    this.sessionIdDisplay = page.getByTestId('session-id');
    this.vibeButtonsContainer = page.getByTestId('vibe-buttons-container');
    this.thumbsUpButton = page.getByTestId('vibe-button-thumbs-up');
    this.confusedButton = page.getByTestId('vibe-button-confused');
    this.sleepyButton = page.getByTestId('vibe-button-sleepy');
    this.pageTitle = page.locator('h1').first();
  }

  async isVisible() {
    await expect(this.page.getByTestId('participant-page')).toBeVisible();
  }

  async goBack() {
    await this.backButton.click();
    await this.page.waitForURL('/');
  }

  async selectVibe(vibeType: 'thumbs-up' | 'confused' | 'sleepy') {
    const button = this.page.getByTestId(`vibe-button-${vibeType}`);
    await button.click();

    // Wait for submission feedback or success state
    await expect(button).toContainText('Sent', { timeout: 10000 });
  }

  async verifySessionInfo(expectedSessionId?: string) {
    await expect(this.sessionInfo).toBeVisible();
    await expect(this.sessionIdDisplay).toBeVisible();

    if (expectedSessionId) {
      // Compare last 8 characters since that's what's displayed
      const displayedId = await this.sessionIdDisplay.textContent();
      expect(displayedId).toBe(expectedSessionId.slice(-8));
    }
  }

  async verifyVibeButtonsVisible() {
    await expect(this.vibeButtonsContainer).toBeVisible();
    await expect(this.thumbsUpButton).toBeVisible();
    await expect(this.confusedButton).toBeVisible();
    await expect(this.sleepyButton).toBeVisible();
  }

  async verifyVibeButtonsEnabled() {
    await expect(this.thumbsUpButton).toBeEnabled();
    await expect(this.confusedButton).toBeEnabled();
    await expect(this.sleepyButton).toBeEnabled();
  }

  async verifyPageTitle() {
    await expect(this.pageTitle).toContainText('VibeCheck');
  }

  async waitForSubmissionLoading(
    vibeType: 'thumbs-up' | 'confused' | 'sleepy',
  ) {
    const button = this.page.getByTestId(`vibe-button-${vibeType}`);
    await expect(button).toContainText('Sending...');
  }

  async verifyVibeLabels() {
    await expect(this.thumbsUpButton).toContainText('Everything is clear');
    await expect(this.confusedButton).toContainText('I need help');
    await expect(this.sleepyButton).toContainText('I need a break');
  }

  async verifyVibeEmojis() {
    await expect(this.thumbsUpButton).toContainText('👍');
    await expect(this.confusedButton).toContainText('🤔');
    await expect(this.sleepyButton).toContainText('😴');
  }

  async getSessionId(): Promise<string> {
    return (await this.sessionIdDisplay.textContent()) || '';
  }
}
