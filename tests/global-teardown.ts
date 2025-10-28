import { FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('Global teardown: Cleaning up test environment...');

  // You can add any global cleanup here, such as:
  // - Database cleanup
  // - Log collection
  // - Resource cleanup

  console.log('Global teardown completed.');
}

export default globalTeardown;
