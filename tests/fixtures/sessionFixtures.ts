import { test as base } from '@playwright/test';
import { LandingPage } from '../pages/LandingPage';
import { HostPage } from '../pages/HostPage';
import { ParticipantPage } from '../pages/ParticipantPage';
import { QRCodeModal } from '../pages/QRCodeModal';
import { QRScannerPage } from '../pages/QRScannerPage';
import { generateTestSessionId } from '../utils/helpers';

type VibeCheckFixtures = {
  landingPage: LandingPage;
  hostPage: HostPage;
  participantPage: ParticipantPage;
  qrCodeModal: QRCodeModal;
  qrScannerPage: QRScannerPage;
  testSessionId: string;
  hostSession: { hostPage: HostPage; sessionId: string };
};

export const test = base.extend<VibeCheckFixtures>({
  landingPage: async ({ page }, use) => {
    const landingPage = new LandingPage(page);
    await landingPage.goto();
    await use(landingPage);
  },

  hostPage: async ({ page }, use) => {
    const hostPage = new HostPage(page);
    await use(hostPage);
  },

  participantPage: async ({ page }, use) => {
    const participantPage = new ParticipantPage(page);
    await use(participantPage);
  },

  qrCodeModal: async ({ page }, use) => {
    const qrCodeModal = new QRCodeModal(page);
    await use(qrCodeModal);
  },

  qrScannerPage: async ({ page }, use) => {
    const qrScannerPage = new QRScannerPage(page);
    await use(qrScannerPage);
  },

  testSessionId: async ({}, use) => {
    const sessionId = generateTestSessionId();
    await use(sessionId);
  },

  // Fixture that creates a host session and returns both the page and session ID
  hostSession: async ({ page }, use) => {
    const landingPage = new LandingPage(page);
    const hostPage = new HostPage(page);

    // Navigate to landing page and start a new session
    await landingPage.goto();
    await landingPage.startNewSession();

    // Wait for host page to load and get session ID
    await hostPage.isVisible();
    const sessionId = await hostPage.getSessionId();

    await use({ hostPage, sessionId });
  },
});

export { expect } from '@playwright/test';
