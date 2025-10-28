import {
  generateSessionId,
  generateUserId,
  generateQRCode,
  getSessionUrl,
  cn,
} from '@/lib/utils';

// Mock uuid
jest.mock('uuid', () => ({
  v4: () => 'mocked-uuid-v4',
}));

// Mock qrcode
jest.mock('qrcode', () => ({
  toDataURL: jest.fn(),
}));

import QRCode from 'qrcode';
const mockQRCode = QRCode as jest.Mocked<typeof QRCode>;

describe('lib/utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.NEXT_PUBLIC_BASE_URL;
    // Mock window location if it exists
    if (typeof window !== 'undefined') {
      delete (window as any).location;
    }
  });

  describe('generateSessionId', () => {
    it('should generate a 5-character alphanumeric string', () => {
      const sessionId = generateSessionId();
      expect(sessionId).toHaveLength(5);
      expect(sessionId).toMatch(/^[A-Z0-9]{5}$/);
    });

    it('should generate unique session IDs', () => {
      const ids = new Set();
      for (let i = 0; i < 100; i++) {
        ids.add(generateSessionId());
      }
      // Should have high uniqueness (allow for small chance of collision)
      expect(ids.size).toBeGreaterThan(95);
    });

    it('should only use valid characters', () => {
      const validChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      const sessionId = generateSessionId();

      for (const char of sessionId) {
        expect(validChars).toContain(char);
      }
    });
  });

  describe('generateUserId', () => {
    it('should generate a UUID v4', () => {
      const userId = generateUserId();
      expect(userId).toBe('mocked-uuid-v4');
    });
  });

  describe('generateQRCode', () => {
    it('should generate QR code with correct URL', async () => {
      mockQRCode.toDataURL.mockResolvedValueOnce(
        'data:image/png;base64,mockdata',
      );

      const result = await generateQRCode('TEST1');

      expect(result).toBe('data:image/png;base64,mockdata');
      expect(mockQRCode.toDataURL).toHaveBeenCalledWith(
        'http://localhost/session/TEST1',
      );
    });

    it('should use environment variable for base URL if available', async () => {
      process.env.NEXT_PUBLIC_BASE_URL = 'https://vibecheck.app';
      mockQRCode.toDataURL.mockResolvedValueOnce(
        'data:image/png;base64,mockdata',
      );

      await generateQRCode('TEST1');

      expect(mockQRCode.toDataURL).toHaveBeenCalledWith(
        'https://vibecheck.app/session/TEST1',
      );
    });

    it('should handle QR code generation errors', async () => {
      mockQRCode.toDataURL.mockRejectedValueOnce(
        new Error('QR generation failed'),
      );

      await expect(generateQRCode('TEST1')).rejects.toThrow(
        'QR generation failed',
      );
    });

    it('should work with special characters in session ID', async () => {
      mockQRCode.toDataURL.mockResolvedValueOnce(
        'data:image/png;base64,mockdata',
      );

      await generateQRCode('TEST@123');

      expect(mockQRCode.toDataURL).toHaveBeenCalledWith(
        'http://localhost/session/TEST@123',
      );
    });
  });

  describe('getSessionUrl', () => {
    it('should return URL with localhost default', () => {
      const url = getSessionUrl('TEST1');
      expect(url).toBe('http://localhost/session/TEST1');
    });

    it('should use environment variable if available', () => {
      process.env.NEXT_PUBLIC_BASE_URL = 'https://vibecheck.app';

      const url = getSessionUrl('TEST1');
      expect(url).toBe('https://vibecheck.app/session/TEST1');
    });

    it('should handle session IDs with special characters', () => {
      const url = getSessionUrl('A@B#C');
      expect(url).toBe('http://localhost/session/A@B#C');
    });

    it('should work with empty session ID', () => {
      const url = getSessionUrl('');
      expect(url).toBe('http://localhost/session/');
    });
  });

  describe('cn (className utility)', () => {
    it('should join valid class names', () => {
      const result = cn('class1', 'class2', 'class3');
      expect(result).toBe('class1 class2 class3');
    });

    it('should filter out falsy values', () => {
      const result = cn(
        'class1',
        null,
        'class2',
        undefined,
        'class3',
        false,
        '',
      );
      expect(result).toBe('class1 class2 class3');
    });

    it('should handle empty input', () => {
      const result = cn();
      expect(result).toBe('');
    });

    it('should handle all falsy values', () => {
      const result = cn(null, undefined, false, '');
      expect(result).toBe('');
    });

    it('should handle single class name', () => {
      const result = cn('single-class');
      expect(result).toBe('single-class');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      const isDisabled = false;

      const result = cn(
        'base-class',
        isActive && 'active',
        isDisabled && 'disabled',
        'another-class',
      );

      expect(result).toBe('base-class active another-class');
    });

    it('should handle classes with spaces', () => {
      const result = cn('class with spaces', 'normal-class');
      expect(result).toBe('class with spaces normal-class');
    });
  });

  describe('getBaseUrl behavior in different environments', () => {
    it('should prioritize environment variable over fallback', () => {
      process.env.NEXT_PUBLIC_BASE_URL = 'https://env-url.com';

      const url = getSessionUrl('TEST1');
      expect(url).toBe('https://env-url.com/session/TEST1');
    });
  });
});
