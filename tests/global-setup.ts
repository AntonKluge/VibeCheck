import { FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('Global setup: Preparing test environment...');

  // Wait for the dev server to be ready
  console.log('Waiting for dev server to be ready...');

  // You can add any global setup here, such as:
  // - Database seeding
  // - Authentication setup
  // - Test data preparation

  console.log('Global setup completed.');
}

export default globalSetup;
