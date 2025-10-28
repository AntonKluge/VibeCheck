'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import QrScanner from 'qr-scanner';
import { ArrowLeft, Camera, AlertTriangle, X, Play } from 'lucide-react';
import { terminology, getIconClasses, feedback } from '@/lib/design-system';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import ShortcutHelper from './ShortcutHelper';
import HelpSystem from './HelpSystem';
import OnboardingWizard, { useOnboarding } from './OnboardingWizard';
import IntelligentErrorHandler from './IntelligentErrorHandler';
import { MetricsClient } from '@/lib/metrics-client';

interface QRScannerProps {
  onBack: () => void;
}

export default function QRScanner({
  onBack,
  ...props
}: QRScannerProps & React.HTMLAttributes<HTMLDivElement>) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [scanner, setScanner] = useState<QrScanner | null>(null);
  const [error, setError] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessingQR, setIsProcessingQR] = useState(false);

  // P8: Add timeout and cancellation controls
  const [scanTimeout, setScanTimeout] = useState(false);
  const [userCancelled, setUserCancelled] = useState(false);

  const {
    showOnboarding,
    resetOnboarding,
    completeOnboarding,
    hasSeenOnboarding,
  } = useOnboarding();

  const handleScanResult = useCallback(
    (data: string) => {
      console.log(`[QRScanner] QR code scanned:`, data);
      setIsProcessingQR(true);
      setError(''); // Clear any previous errors
      setScanTimeout(false);

      try {
        // Extract session ID from URL
        const url = new URL(data);
        console.log(`[QRScanner] Parsed URL:`, {
          pathname: url.pathname,
          origin: url.origin,
        });

        const pathParts = url.pathname.split('/');
        const sessionIndex = pathParts.indexOf('session');

        console.log(`[QRScanner] Path parts:`, pathParts);
        console.log(`[QRScanner] Session index:`, sessionIndex);

        if (sessionIndex !== -1 && pathParts[sessionIndex + 1]) {
          const sessionId = pathParts[sessionIndex + 1];
          console.log(`[QRScanner] Extracted session ID: ${sessionId}`);
          console.log(`[QRScanner] Navigating to: /session/${sessionId}`);

          // Log QR code scan session join
          MetricsClient.logSessionJoin('qr', sessionId);

          // Provide immediate feedback before navigation
          setTimeout(() => {
            router.push(`/session/${sessionId}`);
          }, 300); // Brief delay to show processing feedback
        } else {
          setIsProcessingQR(false);
          console.warn(
            `[QRScanner] Invalid QR code format - no session ID found`,
          );
          setError(
            'This QR code is not for a class check-in. Please scan a valid VibeCheck class code.',
          );
        }
      } catch (error) {
        setIsProcessingQR(false);
        console.error(`[QRScanner] Error parsing QR code:`, error);
        setError(
          'This QR code format is not recognized. Please scan a valid class QR code from your teacher.',
        );
      }
    },
    [router],
  );

  useEffect(() => {
    if (videoRef.current && !userCancelled) {
      const qrScanner = new QrScanner(
        videoRef.current,
        (result) => handleScanResult(result.data),
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
        },
      );

      setScanner(qrScanner);

      return () => {
        qrScanner.destroy();
        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
        }
      };
    }
  }, [handleScanResult, userCancelled]);

  const stopScanning = useCallback(() => {
    if (scanner) {
      scanner.stop();
      setIsScanning(false);

      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
        scanTimeoutRef.current = null;
      }
    }
  }, [scanner]);

  const startScanning = useCallback(async () => {
    if (scanner && !userCancelled) {
      try {
        await scanner.start();
        setIsScanning(true);
        setError('');
        setScanTimeout(false);

        // P8: Set timeout for scanning (30 seconds)
        scanTimeoutRef.current = setTimeout(() => {
          setScanTimeout(true);
          stopScanning();
        }, 30000);
      } catch {
        setError(
          'Cannot access camera. Please allow camera access to scan the class code.',
        );
      }
    }
  }, [scanner, userCancelled, stopScanning]);

  // P8: Add keyboard exit mechanisms
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onBack();
      }
      // Space bar to manually trigger camera start/stop
      if (event.key === ' ') {
        event.preventDefault();
        if (isScanning) {
          stopScanning();
        } else {
          startScanning();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isScanning, onBack, startScanning, stopScanning]);

  // P8: Handle processing cancellation
  const handleCancelProcessing = () => {
    setIsProcessingQR(false);
    setUserCancelled(true);
    stopScanning();
  };

  // P8: Handle scan timeout restart
  const handleRestartScan = () => {
    setScanTimeout(false);
    setError('');
    startScanning();
  };

  // P7: Auto-start camera for routine task acceleration
  useEffect(() => {
    if (scanner && !isScanning) {
      // Auto-start after a brief delay to allow component to settle
      const timer = setTimeout(() => {
        startScanning();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [scanner]); // eslint-disable-line react-hooks/exhaustive-deps

  // P7: Keyboard shortcuts for scanner controls
  const shortcuts = [
    {
      key: 'Space',
      description: 'Start/stop camera',
      callback: () => (isScanning ? stopScanning() : startScanning()),
    },
    {
      key: 'Escape',
      description: 'Go back',
      callback: onBack,
    },
  ];

  useKeyboardShortcuts({ shortcuts });

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex flex-col"
      data-testid="qr-scanner"
      {...props}
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center">
          <button
            onClick={onBack}
            data-testid="back-btn"
            className="text-white hover:text-white/80 transition-colors"
            title="Back to Home (Esc)"
            aria-label="Go back to home"
          >
            <ArrowLeft className={getIconClasses('large')} />
          </button>
          <h1 className="text-xl font-semibold text-white ml-4">
            {terminology.actions.scan}
          </h1>
        </div>

        {/* P7 & P11: Shortcuts and help for advanced users */}
        <div className="flex space-x-2">
          <HelpSystem context="scanning" className="text-white/40" />
          <ShortcutHelper
            shortcuts={shortcuts.map((s) => ({
              key: s.key,
              description: s.description,
            }))}
            className="text-white/40"
          />
          {hasSeenOnboarding && (
            <button
              onClick={resetOnboarding}
              className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all duration-200 backdrop-blur-sm border border-white/30"
              aria-label="Show welcome tour"
            >
              <Play className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm">
          {/* P11: Scanning guidance */}
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <div className="text-2xl">📱</div>
              <div>
                <h4 className="text-sm font-medium text-blue-800 mb-1">
                  Scanning Tips
                </h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Hold device steady at arm&apos;s length</li>
                  <li>• Ensure entire QR code is visible</li>
                  <li>• Use good lighting for best results</li>
                </ul>
              </div>
            </div>
          </div>

          <div
            className="bg-black rounded-lg overflow-hidden mb-4 relative"
            data-testid="scanner-viewfinder"
          >
            <video
              ref={videoRef}
              data-testid="camera-video"
              className="w-full aspect-square object-cover"
              playsInline
            />

            {!isScanning && !userCancelled && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="text-center">
                  <Camera
                    className={`${getIconClasses('xxl')} text-white mx-auto mb-2`}
                  />
                  <p className="text-white text-sm">Camera inactive</p>
                </div>
              </div>
            )}

            {/* P8: QR Processing Overlay with cancel option */}
            {isProcessingQR && (
              <div className="absolute inset-0 bg-green-500/80 flex items-center justify-center">
                <div className="text-center">
                  <div className={feedback.loadingStates.spinner.large}></div>
                  <p className="text-white text-sm mt-2 font-medium">
                    QR Code Recognized!
                  </p>
                  <p className="text-white text-xs mb-3">Joining class...</p>
                  {/* P8: Cancel option during processing */}
                  <button
                    onClick={handleCancelProcessing}
                    className="text-white/80 hover:text-white text-xs underline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* P8: User cancelled overlay */}
            {userCancelled && (
              <div className="absolute inset-0 bg-yellow-500/80 flex items-center justify-center">
                <div className="text-center">
                  <X className="h-12 w-12 text-white mx-auto mb-2" />
                  <p className="text-white text-sm font-medium">
                    Scanning Cancelled
                  </p>
                  <button
                    onClick={() => {
                      setUserCancelled(false);
                      startScanning();
                    }}
                    className="text-white underline text-xs mt-2"
                  >
                    Start Again
                  </button>
                </div>
              </div>
            )}

            {/* P8: Timeout message with recovery */}
            {scanTimeout && (
              <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4 mb-4">
                <div className="text-center">
                  <AlertTriangle className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
                  <p className="text-yellow-100 text-sm font-medium mb-2">
                    Scan timed out
                  </p>
                  <p className="text-yellow-100/80 text-xs mb-3">
                    We couldn&apos;t find a QR code after 30 seconds
                  </p>
                  <button
                    onClick={handleRestartScan}
                    className="text-yellow-200 hover:text-yellow-100 text-sm underline"
                  >
                    Try scanning again
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4">
                <IntelligentErrorHandler
                  error={error}
                  context="scanning"
                  onRetry={handleRestartScan}
                  className="bg-red-500/20 border border-red-500/50"
                />
              </div>
            )}
          </div>

          {/* Compact control buttons */}
          <div className="flex space-x-2 justify-center">
            {!isScanning && !userCancelled ? (
              <button
                onClick={startScanning}
                className="bg-white/90 hover:bg-white text-gray-900 font-medium px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2 text-sm"
              >
                <Camera className="h-4 w-4" />
                <span>Start Camera</span>
              </button>
            ) : isScanning ? (
              <button
                onClick={stopScanning}
                className="bg-red-500/90 hover:bg-red-500 text-white font-medium px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2 text-sm"
              >
                <X className="h-4 w-4" />
                <span>Stop Camera</span>
              </button>
            ) : null}

            <button
              onClick={onBack}
              className="bg-gray-600/90 hover:bg-gray-600 text-white font-medium px-3 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* P8: Help text for keyboard shortcuts */}
      <div className="p-4 text-center">
        <p className="text-white/40 text-xs">
          Keyboard shortcuts: Esc (back) • Space (start/stop camera)
        </p>
      </div>
      {showOnboarding && (
        <OnboardingWizard
          context="first-time"
          onComplete={completeOnboarding}
          onSkip={completeOnboarding}
        />
      )}
    </div>
  );
}
