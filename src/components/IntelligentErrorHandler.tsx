'use client';

import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Wifi,
  Camera,
  Clock,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import { components } from '@/lib/design-system';
import { TooltipHelp } from './HelpSystem';

interface ErrorContext {
  where: string; // Where did the error occur?
  why: string; // Why did it occur?
  how: string; // How can it be fixed?
  prevent: string; // How can it be avoided in future?
  recovery?: string[]; // Step-by-step recovery actions
  relatedHelp?: string[]; // Links to help topics
}

interface IntelligentErrorProps {
  error: Error | string;
  context?: 'scanning' | 'connection' | 'submission' | 'session' | 'camera';
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

// Intelligent error analysis based on error patterns
const analyzeError = (
  error: Error | string,
  context?: string,
): ErrorContext => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  const errorLower = errorMessage.toLowerCase();

  // Camera/scanning errors
  if (
    context === 'camera' ||
    errorLower.includes('camera') ||
    errorLower.includes('permission')
  ) {
    return {
      where: 'Camera access or QR code scanning',
      why: 'Your browser needs permission to access the camera, or the camera is being used by another app',
      how: 'Allow camera permissions and ensure no other apps are using the camera',
      prevent: 'Grant camera permissions when prompted in the future',
      recovery: [
        "Click the camera icon in your browser's address bar",
        'Select "Allow" for camera permissions',
        'Refresh the page and try scanning again',
        'If using mobile, close other camera apps',
      ],
      relatedHelp: ['scanning-troubleshooting', 'camera-permissions'],
    };
  }

  // Network/connection errors
  if (
    context === 'connection' ||
    errorLower.includes('network') ||
    errorLower.includes('fetch') ||
    errorLower.includes('offline')
  ) {
    return {
      where: 'Network connection to VibeCheck servers',
      why: 'Your internet connection is unstable or our servers are temporarily unavailable',
      how: 'Check your internet connection and try again',
      prevent: 'Ensure stable internet connection before joining classes',
      recovery: [
        'Check if other websites load correctly',
        'Try switching between WiFi and mobile data',
        'Wait 30 seconds and try again',
        'Refresh the page if problem persists',
      ],
      relatedHelp: ['connection-issues', 'troubleshooting-guide'],
    };
  }

  // Session/class errors
  if (
    context === 'session' ||
    errorLower.includes('session') ||
    errorLower.includes('not found') ||
    errorLower.includes('404')
  ) {
    return {
      where: 'Joining or accessing the class session',
      why: 'The class session may have ended, or the QR code link is no longer valid',
      how: 'Get a new QR code from your instructor or verify the session is still active',
      prevent: 'Join classes promptly when the QR code is shared',
      recovery: [
        'Ask your instructor if the class is still active',
        'Request a new QR code from your instructor',
        'Try scanning the QR code again',
        'Return to home and join a different class',
      ],
      relatedHelp: ['joining-class', 'session-troubleshooting'],
    };
  }

  // Submission errors
  if (
    context === 'submission' ||
    errorLower.includes('submit') ||
    errorLower.includes('response')
  ) {
    return {
      where: 'Sending your feedback response',
      why: "Your response couldn't reach the server due to network issues or session expiration",
      how: 'Check your connection and try sending your response again',
      prevent: 'Ensure stable internet before responding to check-ins',
      recovery: [
        'Check your internet connection',
        'Try selecting your response again',
        'Wait a moment and retry',
        'Ask instructor if session is still active',
      ],
      relatedHelp: ['response-troubleshooting', 'connection-issues'],
    };
  }

  // QR scanning specific
  if (
    context === 'scanning' ||
    errorLower.includes('qr') ||
    errorLower.includes('scan')
  ) {
    return {
      where: 'QR code scanning process',
      why: "The QR code couldn't be read due to lighting, focus, or code format issues",
      how: 'Ensure good lighting and hold your device steady while scanning',
      prevent: 'Use proper lighting and steady hands when scanning QR codes',
      recovery: [
        'Ensure the entire QR code is visible in the camera frame',
        'Move closer or further from the QR code',
        'Ensure good lighting on the QR code',
        'Try cleaning your camera lens',
        'Ask instructor to display QR code larger',
      ],
      relatedHelp: ['scanning-troubleshooting', 'qr-code-help'],
    };
  }

  // Generic error fallback
  return {
    where: 'Using VibeCheck',
    why: 'An unexpected error occurred in the application',
    how: 'Try refreshing the page or restarting the action',
    prevent: 'Ensure you have a stable internet connection and updated browser',
    recovery: [
      'Refresh the page and try again',
      'Check your internet connection',
      'Clear your browser cache if problem persists',
      'Contact technical support if error continues',
    ],
    relatedHelp: ['general-troubleshooting', 'getting-help'],
  };
};

const getErrorIcon = (context?: string) => {
  switch (context) {
    case 'camera':
    case 'scanning':
      return Camera;
    case 'connection':
      return Wifi;
    case 'submission':
      return Clock;
    default:
      return AlertTriangle;
  }
};

export default function IntelligentErrorHandler({
  error,
  context,
  onRetry,
  onDismiss,
  className = '',
}: IntelligentErrorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const errorAnalysis = analyzeError(error, context);
  const ErrorIcon = getErrorIcon(context);

  // Auto-expand for critical errors
  useEffect(() => {
    if (context === 'camera' || context === 'session') {
      setIsExpanded(true);
    }
  }, [context]);

  const errorMessage = typeof error === 'string' ? error : error.message;

  return (
    <div
      className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}
    >
      {/* Main Error Display */}
      <div className="flex items-start space-x-3">
        <ErrorIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-red-800">
            Something went wrong
          </h3>
          <p className="text-sm text-red-700 mt-1">{errorMessage}</p>

          {/* Quick Actions */}
          <div className="flex items-center space-x-4 mt-3">
            {onRetry && (
              <button
                onClick={onRetry}
                className="inline-flex items-center space-x-1 text-sm text-red-700 hover:text-red-900 font-medium"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </button>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center space-x-1 text-sm text-red-600 hover:text-red-800"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Why did this happen?</span>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-red-400 hover:text-red-600"
            aria-label="Dismiss error"
          >
            ×
          </button>
        )}
      </div>

      {/* Expanded Error Analysis - P11: Intelligent Help */}
      {isExpanded && (
        <div className="mt-4 border-t border-red-200 pt-4 space-y-4">
          {/* Where & Why */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center">
                📍 Where did this occur?
              </h4>
              <p className="text-sm text-red-700 bg-red-100 rounded p-2">
                {errorAnalysis.where}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center">
                🤔 Why did this happen?
              </h4>
              <p className="text-sm text-red-700 bg-red-100 rounded p-2">
                {errorAnalysis.why}
              </p>
            </div>
          </div>

          {/* How to Fix */}
          <div>
            <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center">
              🔧 How to fix this now
            </h4>
            <p className="text-sm text-red-700 bg-red-100 rounded p-2 mb-2">
              {errorAnalysis.how}
            </p>

            {errorAnalysis.recovery && (
              <div>
                <button
                  onClick={() => setShowRecovery(!showRecovery)}
                  className="text-sm text-red-600 hover:text-red-800 font-medium mb-2 flex items-center space-x-1"
                >
                  <span>Step-by-step recovery guide</span>
                  {showRecovery ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showRecovery && (
                  <ol className="text-sm text-red-700 space-y-1 ml-4">
                    {errorAnalysis.recovery.map((step, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="bg-red-200 text-red-800 rounded-full w-5 h-5 flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>

          {/* Prevention Tips */}
          <div>
            <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center">
              🛡️ How to avoid this in the future
            </h4>
            <p className="text-sm text-red-700 bg-red-100 rounded p-2">
              {errorAnalysis.prevent}
            </p>
          </div>

          {/* Related Help Topics */}
          {errorAnalysis.relatedHelp &&
            errorAnalysis.relatedHelp.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center">
                  📚 Related Help Topics
                </h4>
                <div className="flex flex-wrap gap-2">
                  {errorAnalysis.relatedHelp.map((helpId, index) => (
                    <TooltipHelp
                      key={index}
                      content={`Get more help about ${helpId.replace('-', ' ')}`}
                      title="Help Topic"
                      context={context}
                    >
                      <button className="inline-flex items-center space-x-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">
                        <span>
                          {helpId
                            .replace('-', ' ')
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                        </span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </TooltipHelp>
                  ))}
                </div>
              </div>
            )}

          {/* Additional Actions */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-red-200">
            {onRetry && (
              <button
                onClick={onRetry}
                className={`${components.button.primary} bg-red-600 hover:bg-red-700 text-xs`}
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Try Again
              </button>
            )}

            <button
              onClick={() => window.location.reload()}
              className={`${components.button.secondary} border-red-300 text-red-700 hover:bg-red-50 text-xs`}
            >
              Refresh Page
            </button>

            <button
              onClick={() => window.history.back()}
              className={`${components.button.secondary} border-red-300 text-red-700 hover:bg-red-50 text-xs`}
            >
              Go Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Hook for easy error handling with intelligent analysis
export function useIntelligentErrorHandler() {
  const [error, setError] = useState<Error | string | null>(null);
  const [context, setContext] = useState<string>('');

  const handleError = (error: Error | string, context?: string) => {
    setError(error);
    if (context) setContext(context);
  };

  const clearError = () => {
    setError(null);
    setContext('');
  };

  return {
    error,
    context,
    handleError,
    clearError,
    IntelligentErrorHandler,
  };
}

// Quick error helper for common scenarios
export function QuickErrorHelp({
  errorType,
}: {
  errorType: 'camera' | 'connection' | 'scanning' | 'session';
}) {
  const errorMessages = {
    camera: 'Camera access denied or unavailable',
    connection: 'Connection to server failed',
    scanning: 'QR code could not be read',
    session: 'Class session not found',
  };

  return (
    <IntelligentErrorHandler
      error={errorMessages[errorType]}
      context={errorType}
      className="mb-4"
    />
  );
}
