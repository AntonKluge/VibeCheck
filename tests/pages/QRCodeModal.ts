import { Page, Locator, expect } from '@playwright/test';

export class QRCodeModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly closeButton: Locator;
  readonly sessionCodeCard: Locator;
  readonly sessionCode: Locator;
  readonly qrCodeContainer: Locator;
  readonly qrCodeImage: Locator;
  readonly qrLoadingSpinner: Locator;
  readonly copyLinkButton: Locator;
  readonly modalTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.getByTestId('qr-code-modal');
    this.closeButton = page.getByTestId('close-modal-btn');
    this.sessionCodeCard = page.getByTestId('session-code-card');
    this.sessionCode = page.getByTestId('session-code');
    this.qrCodeContainer = page.getByTestId('qr-code-container');
    this.qrCodeImage = page.getByTestId('qr-code-image');
    this.qrLoadingSpinner = page.getByTestId('qr-loading');
    this.copyLinkButton = page.getByTestId('copy-link-btn');
    this.modalTitle = page.locator('h2').filter({ hasText: 'Share Class' });
  }

  async isVisible() {
    await expect(this.modal).toBeVisible();
  }

  async close() {
    await this.closeButton.click();
    await expect(this.modal).not.toBeVisible();
  }

  async closeByClickingBackdrop() {
    // Click outside the modal content to close
    await this.modal.click({ position: { x: 10, y: 10 } });
    await expect(this.modal).not.toBeVisible();
  }

  async closeByEscapeKey() {
    await this.page.keyboard.press('Escape');
    await expect(this.modal).not.toBeVisible();
  }

  async getSessionCode(): Promise<string> {
    return (await this.sessionCode.textContent()) || '';
  }

  async copySessionCode() {
    await this.sessionCodeCard.click();
    // Verify copy feedback appears
    await expect(this.sessionCodeCard).toContainText('Copied!');
  }

  async copySessionLink() {
    await this.copyLinkButton.click();
    // Verify copy feedback appears
    await expect(this.copyLinkButton).toContainText('Copied');
  }

  async verifySessionCode(expectedCode: string) {
    await expect(this.sessionCode).toHaveText(expectedCode);
    // Verify it's a valid 5-character code
    expect(expectedCode).toMatch(/^[A-Z0-9]{5}$/);
  }

  async verifyQRCodeLoaded() {
    // First check if there's a loading spinner
    const hasSpinner = await this.qrLoadingSpinner
      .isVisible()
      .catch(() => false);

    if (hasSpinner) {
      // Wait for QR code to load
      await expect(this.qrLoadingSpinner).not.toBeVisible({ timeout: 10000 });
    }

    // Verify QR code image is visible
    await expect(this.qrCodeImage).toBeVisible();
  }

  async verifyModalStructure() {
    await expect(this.modalTitle).toBeVisible();
    await expect(this.sessionCodeCard).toBeVisible();
    await expect(this.qrCodeContainer).toBeVisible();
    await expect(this.copyLinkButton).toBeVisible();
    await expect(this.closeButton).toBeVisible();
  }

  async verifySessionCodeFormat() {
    const code = await this.getSessionCode();
    expect(code).toMatch(/^[A-Z0-9]{5}$/);
    expect(code).toHaveLength(5);
  }

  async verifyInstructionalText() {
    await expect(this.modal).toContainText('Students enter this code to join');
    await expect(this.modal).toContainText('Or scan with camera');
  }
}
