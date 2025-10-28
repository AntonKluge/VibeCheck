# VibeCheck E2E Testing Suite

This directory contains comprehensive end-to-end tests for the VibeCheck application using Playwright.

## 🧪 Test Structure

### Core Test Files

- `landing.spec.ts` - Landing page functionality and navigation
- `host-journey.spec.ts` - Teacher/instructor workflow and dashboard
- `participant-journey.spec.ts` - Student workflow and vibe submission
- `qr-scanner.spec.ts` - QR code scanning functionality
- `edge-cases.spec.ts` - Error handling and edge case scenarios
- `integration.spec.ts` - Full end-to-end user flows

### Page Object Models

Located in `pages/` directory:

- `LandingPage.ts` - Landing page interactions
- `HostPage.ts` - Host dashboard interactions
- `ParticipantPage.ts` - Participant page interactions
- `QRCodeModal.ts` - QR code modal interactions
- `QRScannerPage.ts` - QR scanner page interactions

### Utilities and Fixtures

- `utils/helpers.ts` - Test utility functions
- `fixtures/sessionFixtures.ts` - Reusable test fixtures and setup
- `global-setup.ts` - Global test environment setup
- `global-teardown.ts` - Global test cleanup

## 🚀 Running Tests

### Prerequisites

```bash
# Install dependencies
yarn install

# Install Playwright browsers
npx playwright install
```

### Run All Tests

```bash
# Run all tests across all browsers
npx playwright test

# Run tests in headed mode (visible browser)
npx playwright test --headed

# Run specific test file
npx playwright test landing.spec.ts

# Run tests for specific browser
npx playwright test --project=chromium
```

### Development Mode

```bash
# Run tests with UI mode for debugging
npx playwright test --ui

# Run tests in debug mode
npx playwright test --debug

# Run with trace viewer
npx playwright test --trace on
```

## 📊 Test Coverage

### User Journeys Covered

1. **Teacher/Instructor Flow**

   - Create new session
   - View session dashboard
   - Share QR code and session link
   - Monitor real-time analytics
   - Control session settings

2. **Student/Participant Flow**

   - Join via QR code scanning
   - Join via manual code entry
   - Submit vibe responses
   - View submission feedback

3. **Cross-Platform Testing**
   - Desktop browsers (Chrome, Firefox, Safari)
   - Mobile viewports (iOS, Android)
   - Different screen resolutions

### Key Features Tested

- ✅ Session creation and management
- ✅ QR code generation and scanning
- ✅ Real-time vibe submission
- ✅ Responsive design
- ✅ Keyboard navigation and shortcuts
- ✅ Error handling and edge cases
- ✅ Network failure scenarios
- ✅ Accessibility features

## 🛠 Test Configuration

### Playwright Config (`playwright.config.ts`)

- Multi-browser testing (Chromium, Firefox, WebKit)
- Mobile device emulation
- Automatic dev server startup
- Screenshot and video capture on failures
- Trace collection for debugging

### CI/CD Integration

- Automated tests on PR and push to main
- Matrix builds across different browsers
- Artifact collection for failed tests
- Smoke tests for quick validation

## 📋 Test Data and Fixtures

### Session Fixtures

The `sessionFixtures.ts` provides reusable test setups:

- `landingPage` - Pre-navigated landing page
- `hostSession` - Created host session with session ID
- `testSessionId` - Generated test session ID

### Test Utilities

Helper functions for common operations:

- Network condition simulation
- Camera permission mocking
- Screenshot capture for debugging
- Retry mechanisms for flaky operations

## 🐛 Debugging Tests

### Visual Debugging

```bash
# Open Playwright Test Runner UI
npx playwright test --ui

# Run with browser visible
npx playwright test --headed

# Take screenshots on failure
npx playwright test --screenshot=only-on-failure
```

### Trace Analysis

```bash
# Record traces
npx playwright test --trace on

# View trace files
npx playwright show-trace test-results/trace.zip
```

### Debug Mode

```bash
# Step through tests line by line
npx playwright test --debug

# Debug specific test
npx playwright test landing.spec.ts --debug
```

## 📈 Test Reports

### HTML Report

```bash
# Generate and view HTML report
npx playwright show-report
```

Reports include:

- Test execution timeline
- Screenshots and videos of failures
- Trace files for debugging
- Performance metrics

### CI Reports

- Automated artifact upload on failure
- Test result summaries in PR comments
- Performance regression detection

## 🔧 Maintenance

### Adding New Tests

1. Create test file in appropriate category
2. Use existing page objects when possible
3. Add new page objects for new components
4. Include both positive and negative test cases
5. Add accessibility and keyboard navigation tests

### Updating Tests

1. Update page objects when UI changes
2. Maintain test data and fixtures
3. Update selectors when test IDs change
4. Review and update timeout values as needed

### Best Practices

- Use data-testid attributes for reliable element selection
- Keep tests independent and atomic
- Use page object model for reusability
- Mock external dependencies when needed
- Include both happy path and error scenarios

## 🚨 Troubleshooting

### Common Issues

1. **Timeout Errors**

   - Increase timeout values in config
   - Check for slow network conditions
   - Verify element selectors are correct

2. **Flaky Tests**

   - Add proper wait conditions
   - Use retry mechanisms for unstable operations
   - Check for race conditions

3. **Browser Launch Failures**
   - Ensure browsers are installed: `npx playwright install`
   - Check system dependencies: `npx playwright install-deps`
   - Verify sufficient system resources

### Getting Help

- Check Playwright documentation: https://playwright.dev/
- Review test logs and traces
- Use debug mode for step-by-step execution
- Consult team for test-specific issues

## 📦 Dependencies

Key testing dependencies:

- `@playwright/test` - Core testing framework
- Browser binaries (Chromium, Firefox, WebKit)
- System dependencies for browser execution

The test suite is designed to be comprehensive, maintainable, and reliable for ensuring the quality of the VibeCheck application across different browsers and devices.
