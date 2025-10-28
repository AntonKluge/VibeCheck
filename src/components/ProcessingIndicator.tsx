'use client';

import { useEffect, useState } from 'react';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { feedback, timing } from '@/lib/design-system';

export type ProcessingState = 'idle' | 'processing' | 'success' | 'error';
export type ProcessingMode =
  | 'scanning'
  | 'connecting'
  | 'submitting'
  | 'loading';

interface ProcessingIndicatorProps {
  state: ProcessingState;
  mode?: ProcessingMode;
  message?: string;
  details?: string;
  duration?: number; // Expected duration in milliseconds
  progress?: number; // Progress percentage (0-100)
  onCancel?: () => void;
  className?: string;
}

export default function ProcessingIndicator({
  state,
  mode = 'loading',
  message,
  details,
  duration = 1000,
  progress,
  onCancel,
  className = '',
}: ProcessingIndicatorProps) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    if (state !== 'processing') return;

    const interval = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 100);

    return () => clearInterval(interval);
  }, [state, startTime]);

  // Determine feedback type based on timing
  const feedbackType = timing.getFeedbackType(duration);
  const shouldShowProgress =
    feedbackType === 'moderate' || feedbackType === 'slow';
  const shouldShowCancel = feedbackType === 'slow' && onCancel;

  const getModeConfig = () => {
    return feedback.mode[mode];
  };

  const getProgressValue = () => {
    if (typeof progress === 'number') {
      return Math.min(100, Math.max(0, progress));
    }

    // Estimate progress based on elapsed time and expected duration
    if (duration > 0) {
      return Math.min(95, (elapsedTime / duration) * 100);
    }

    return 0;
  };

  const getStateIcon = () => {
    switch (state) {
      case 'processing':
        return <Loader2 className="h-5 w-5 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getTimeElapsedText = () => {
    const seconds = Math.floor(elapsedTime / 1000);
    if (seconds < 1) return '';
    if (seconds < 60) return `${seconds}s`;
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  };

  if (state === 'idle') return null;

  const modeConfig = getModeConfig();
  const progressValue = getProgressValue();
  const timeElapsed = getTimeElapsedText();

  return (
    <div
      className={`bg-white rounded-lg shadow-lg p-4 max-w-md w-full ${className}`}
    >
      {/* Header with icon and mode */}
      <div className="flex items-center space-x-3 mb-3">
        <div className="text-2xl">{modeConfig.icon}</div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            {getStateIcon()}
            <h3 className="font-medium text-gray-900">
              {message || modeConfig.label}
            </h3>
          </div>
          <p className="text-sm text-gray-600">
            {details || modeConfig.description}
          </p>
        </div>
      </div>

      {/* Progress bar for moderate/slow operations */}
      {shouldShowProgress && state === 'processing' && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span>{Math.round(progressValue)}%</span>
          </div>
          <div className={feedback.loadingStates.progress.bar}>
            <div
              className={feedback.loadingStates.progress.fill}
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>
      )}

      {/* Time elapsed for long operations */}
      {timeElapsed && feedbackType === 'slow' && (
        <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
          <span>Time elapsed: {timeElapsed}</span>
          {duration > 0 && (
            <span>
              Est. remaining:{' '}
              {Math.max(0, Math.ceil((duration - elapsedTime) / 1000))}s
            </span>
          )}
        </div>
      )}

      {/* Cancel button for long operations */}
      {shouldShowCancel && state === 'processing' && (
        <div className="flex justify-end">
          <button
            onClick={onCancel}
            className="text-sm text-gray-600 hover:text-gray-800 underline"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Status message for completed states */}
      {state === 'success' && (
        <div className="text-sm text-green-700 bg-green-50 rounded p-2 mt-2">
          ✓ {message || 'Operation completed successfully'}
        </div>
      )}

      {state === 'error' && (
        <div className="text-sm text-red-700 bg-red-50 rounded p-2 mt-2">
          ✗ {message || 'Operation failed'}
        </div>
      )}
    </div>
  );
}
