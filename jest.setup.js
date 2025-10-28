import '@testing-library/jest-dom';

// Mock Next.js API functionality
jest.mock('next/server', () => {
  const originalModule = jest.requireActual('next/server');

  return {
    ...originalModule,
    NextRequest: jest.fn().mockImplementation((input, init = {}) => {
      const url = typeof input === 'string' ? input : input.url;
      return {
        url,
        method: init.method || 'GET',
        body: init.body,
        headers: new Map(Object.entries(init.headers || {})),
        json: jest.fn().mockImplementation(async () => {
          return JSON.parse(init.body || '{}');
        }),
      };
    }),
    NextResponse: {
      json: jest.fn().mockImplementation((data, init = {}) => {
        return {
          status: init.status || 200,
          json: jest.fn().mockResolvedValue(data),
        };
      }),
    },
  };
});

if (typeof global.Response === 'undefined') {
  global.Response = class Response {
    constructor(body, init = {}) {
      this.status = init.status || 200;
      this.body = body;
    }

    async json() {
      return JSON.parse(this.body || '{}');
    }
  };
}

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
      prefetch: jest.fn(),
    };
  },
  useSearchParams() {
    return new URLSearchParams();
  },
  usePathname() {
    return '';
  },
}));

// Mock WebSocket and Socket.IO
global.WebSocket = jest.fn(() => ({
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  send: jest.fn(),
  close: jest.fn(),
}));

// Mock window.navigator.mediaDevices for QR scanner
Object.defineProperty(global.navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: jest.fn(() =>
      Promise.resolve({
        getTracks: () => [{ stop: jest.fn() }],
      }),
    ),
  },
});

// Mock clipboard API
Object.defineProperty(global.navigator, 'clipboard', {
  writable: true,
  value: {
    writeText: jest.fn(() => Promise.resolve()),
  },
});

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Silence console errors in tests unless explicitly needed
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
