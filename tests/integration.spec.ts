import { test, expect } from './fixtures/sessionFixtures';
import { takeDebugScreenshot } from './utils/helpers';

test.describe('Full Integration Tests', () => {
  test('complete teacher-student flow', async ({ browser }) => {
    // Create two separate browser contexts for teacher and student
    const teacherContext = await browser.newContext();
    const studentContext = await browser.newContext();

    const teacherPage = await teacherContext.newPage();
    const studentPage = await studentContext.newPage();

    try {
      // Teacher creates session
      await teacherPage.goto('/');
      await expect(teacherPage.getByTestId('landing-page')).toBeVisible();

      await teacherPage.getByTestId('start-session-btn').click();
      await expect(teacherPage.getByTestId('host-page')).toBeVisible();

      // Get session ID
      const sessionId = await teacherPage
        .getByTestId('session-id')
        .textContent();
      expect(sessionId).toMatch(/^[A-Z0-9]{5}$/);

      // Teacher opens QR code
      await teacherPage.getByTestId('show-qr-btn').click();
      await expect(teacherPage.getByTestId('qr-code-modal')).toBeVisible();

      // Student joins session
      await studentPage.goto(`/session/${sessionId}`);
      await expect(studentPage.getByTestId('participant-page')).toBeVisible();

      // Verify student sees correct session
      const displayedSessionId = await studentPage
        .getByTestId('session-id')
        .textContent();
      expect(displayedSessionId).toBe(sessionId?.slice(-8));

      // Student submits vibe
      await studentPage.getByTestId('vibe-button-thumbs-up').click();
      await expect(
        studentPage.getByTestId('vibe-button-thumbs-up'),
      ).toContainText('Sent', { timeout: 10000 });

      // Teacher should see updated analytics (this would depend on real-time updates)
      await teacherPage.getByTestId('close-modal-btn').click();
      await expect(teacherPage.getByTestId('vibe-heatmap')).toBeVisible();

      // Take screenshot of final state
      await takeDebugScreenshot(teacherPage, 'integration-teacher-final');
      await takeDebugScreenshot(studentPage, 'integration-student-final');
    } finally {
      await teacherContext.close();
      await studentContext.close();
    }
  });

  test('multiple students joining same session', async ({ browser }) => {
    const teacherContext = await browser.newContext();
    const student1Context = await browser.newContext();
    const student2Context = await browser.newContext();
    const student3Context = await browser.newContext();

    const teacherPage = await teacherContext.newPage();
    const student1Page = await student1Context.newPage();
    const student2Page = await student2Context.newPage();
    const student3Page = await student3Context.newPage();

    try {
      // Teacher creates session
      await teacherPage.goto('/');
      await teacherPage.getByTestId('start-session-btn').click();
      await expect(teacherPage.getByTestId('host-page')).toBeVisible();

      const sessionId = await teacherPage
        .getByTestId('session-id')
        .textContent();

      // Multiple students join concurrently
      await Promise.all([
        student1Page.goto(`/session/${sessionId}`),
        student2Page.goto(`/session/${sessionId}`),
        student3Page.goto(`/session/${sessionId}`),
      ]);

      // Verify all students see the session
      await Promise.all([
        expect(student1Page.getByTestId('participant-page')).toBeVisible(),
        expect(student2Page.getByTestId('participant-page')).toBeVisible(),
        expect(student3Page.getByTestId('participant-page')).toBeVisible(),
      ]);

      // Students submit different vibes
      await Promise.all([
        student1Page.getByTestId('vibe-button-thumbs-up').click(),
        student2Page.getByTestId('vibe-button-confused').click(),
        student3Page.getByTestId('vibe-button-sleepy').click(),
      ]);

      // Verify submissions
      await Promise.all([
        expect(student1Page.getByTestId('vibe-button-thumbs-up')).toContainText(
          'Sent',
          { timeout: 10000 },
        ),
        expect(student2Page.getByTestId('vibe-button-confused')).toContainText(
          'Sent',
          { timeout: 10000 },
        ),
        expect(student3Page.getByTestId('vibe-button-sleepy')).toContainText(
          'Sent',
          { timeout: 10000 },
        ),
      ]);
    } finally {
      await Promise.all([
        teacherContext.close(),
        student1Context.close(),
        student2Context.close(),
        student3Context.close(),
      ]);
    }
  });

  test('session persistence across browser refresh', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      // Create session
      await page.goto('/');
      await page.getByTestId('start-session-btn').click();
      await expect(page.getByTestId('host-page')).toBeVisible();

      const sessionId = await page.getByTestId('session-id').textContent();

      // Refresh page
      await page.reload();

      // Session should still be accessible
      await expect(page.getByTestId('host-page')).toBeVisible();
      const sessionIdAfterRefresh = await page
        .getByTestId('session-id')
        .textContent();
      expect(sessionIdAfterRefresh).toBe(sessionId);
    } finally {
      await context.close();
    }
  });

  test('QR code scanning flow simulation', async ({ browser }) => {
    const teacherContext = await browser.newContext();
    const studentContext = await browser.newContext();

    const teacherPage = await teacherContext.newPage();
    const studentPage = await studentContext.newPage();

    try {
      // Teacher creates session
      await teacherPage.goto('/');
      await teacherPage.getByTestId('start-session-btn').click();
      const sessionId = await teacherPage
        .getByTestId('session-id')
        .textContent();

      // Student goes to QR scanner
      await studentPage.goto('/');
      await studentPage.getByTestId('scan-qr-btn').click();
      await expect(studentPage.getByTestId('qr-scanner')).toBeVisible();

      // Simulate successful QR scan by navigating directly
      await studentPage.goto(`/session/${sessionId}`);
      await expect(studentPage.getByTestId('participant-page')).toBeVisible();

      // Verify student can submit vibe
      await studentPage.getByTestId('vibe-button-confused').click();
      await expect(
        studentPage.getByTestId('vibe-button-confused'),
      ).toContainText('Sent', { timeout: 10000 });
    } finally {
      await teacherContext.close();
      await studentContext.close();
    }
  });

  test('manual code entry flow', async ({ browser }) => {
    const teacherContext = await browser.newContext();
    const studentContext = await browser.newContext();

    const teacherPage = await teacherContext.newPage();
    const studentPage = await studentContext.newPage();

    try {
      // Teacher creates session
      await teacherPage.goto('/');
      await teacherPage.getByTestId('start-session-btn').click();
      const sessionId = await teacherPage
        .getByTestId('session-id')
        .textContent();

      // Student uses manual code entry
      await studentPage.goto('/');
      await studentPage.getByTestId('manual-code-input').fill(sessionId || '');
      await studentPage.getByTestId('manual-join-btn').click();

      // Should navigate to participant page
      await expect(studentPage.getByTestId('participant-page')).toBeVisible();

      // Verify session info matches
      const displayedId = await studentPage
        .getByTestId('session-id')
        .textContent();
      expect(displayedId).toBe(sessionId?.slice(-8));
    } finally {
      await teacherContext.close();
      await studentContext.close();
    }
  });

  test('host controls and real-time features', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      // Create session
      await page.goto('/');
      await page.getByTestId('start-session-btn').click();
      await expect(page.getByTestId('host-page')).toBeVisible();

      // Test polling controls
      await page.getByTestId('toggle-polling-btn').click();
      await expect(page.getByText('Auto-refresh paused')).toBeVisible();

      await page.getByTestId('toggle-polling-btn').click();
      await expect(page.getByText('Auto-refresh paused')).not.toBeVisible();

      // Test refresh functionality
      await page.getByTestId('refresh-btn').click();
      await expect(page.getByTestId('vibe-heatmap')).toBeVisible();

      // Test QR code modal
      await page.getByTestId('show-qr-btn').click();
      await expect(page.getByTestId('qr-code-modal')).toBeVisible();

      // Test QR code copy functionality
      await page.getByTestId('session-code-card').click();
      await expect(page.getByText('Copied!')).toBeVisible();

      await page.getByTestId('close-modal-btn').click();
      await expect(page.getByTestId('qr-code-modal')).not.toBeVisible();
    } finally {
      await context.close();
    }
  });

  test('keyboard shortcuts integration', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      // Test landing page shortcuts
      await page.goto('/');

      // 'h' for host session
      await page.keyboard.press('h');
      await expect(page.getByTestId('host-page')).toBeVisible();

      // 'q' for QR code
      await page.keyboard.press('q');
      await expect(page.getByTestId('qr-code-modal')).toBeVisible();

      // Escape to close
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('qr-code-modal')).not.toBeVisible();

      // 'r' for refresh
      await page.keyboard.press('r');
      await expect(page.getByTestId('vibe-heatmap')).toBeVisible();

      // Space for pause/resume
      await page.keyboard.press(' ');
      await expect(page.getByText('Auto-refresh paused')).toBeVisible();
    } finally {
      await context.close();
    }
  });
});
