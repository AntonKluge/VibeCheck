'use client';

import React, { useState, useCallback } from 'react';
import {
  AlertTriangle,
  Info,
  AlertCircle,
  X,
  ExternalLink,
  Undo2,
  Clock,
} from 'lucide-react';
import { ConstructiveError, UndoAction } from '@/types';
import { ErrorHandler } from '@/lib/error-handling';
import { accessibility, visualHierarchy } from '@/lib/design-system';

interface ConstructiveErrorDisplayProps {
  error: ConstructiveError;
  onDismiss?: () => void;
  className?: string;
}

export default function ConstructiveErrorDisplay({
  error,
  onDismiss,
  className = '',
}: ConstructiveErrorDisplayProps) {
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [undoActions] = useState<UndoAction[]>(ErrorHandler.getUndoActions());

  const getSeverityIcon = () => {
    switch (error.severity) {
      case 'critical':
        return <AlertTriangle className="h-6 w-6 text-red-500" />;
      case 'high':
        return <AlertCircle className="h-6 w-6 text-orange-500" />;
      case 'medium':
        return <Info className="h-6 w-6 text-yellow-500" />;
      default:
        return <Info className="h-6 w-6 text-blue-500" />;
    }
  };

  const getSeverityStyles = () => {
    switch (error.severity) {
      case 'critical':
        return 'border-red-300 bg-red-50 text-red-900';
      case 'high':
        return 'border-orange-300 bg-orange-50 text-orange-900';
      case 'medium':
        return 'border-yellow-300 bg-yellow-50 text-yellow-900';
      default:
        return 'border-blue-300 bg-blue-50 text-blue-900';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div
      className={`rounded-lg border-2 p-6 shadow-lg max-w-2xl ${getSeverityStyles()} ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-3">
          {getSeverityIcon()}
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{error.title}</h3>
            <p className="text-sm opacity-90 mt-1">{error.message}</p>
            <div className="flex items-center space-x-4 text-xs opacity-70 mt-2">
              <span>Category: {error.category}</span>
              <span className="flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {formatTimestamp(error.timestamp)}
              </span>
            </div>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 hover:opacity-70 transition-opacity"
            aria-label="Dismiss error"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Primary Solutions */}
      <div className="mb-6">
        <h4 className="text-sm font-medium mb-3">Recommended Actions:</h4>
        <div className="space-y-2">
          {error.solutions.map((solution, index) => (
            <button
              key={index}
              onClick={solution.action}
              className={`
                w-full text-left p-3 rounded-lg border transition-all
                flex items-center space-x-3
                ${
                  solution.primary
                    ? visualHierarchy.getButtonEmphasis('primary') +
                      ' shadow-md'
                    : 'border-current bg-white/50 hover:bg-white/80'
                }
                ${accessibility.focus.default}
              `}
            >
              {solution.icon && (
                <span className="text-lg">{solution.icon}</span>
              )}
              <span className="font-medium">{solution.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Undo Actions (P10: Enable withdrawal of commands) */}
      {undoActions.length > 0 && (
        <div className="mb-6 p-4 bg-white/30 rounded-lg border border-current">
          <h4 className="text-sm font-medium mb-3 flex items-center">
            <Undo2 className="h-4 w-4 mr-2" />
            Undo Recent Actions:
          </h4>
          <div className="space-y-2">
            {undoActions.slice(0, 3).map((undoAction) => (
              <button
                key={undoAction.id}
                onClick={undoAction.action}
                className="w-full text-left p-2 rounded border border-current bg-white/50 hover:bg-white/80 transition-all text-sm"
              >
                {undoAction.description}
                {undoAction.expiresAt && (
                  <span className="text-xs opacity-70 ml-2">
                    (expires in{' '}
                    {Math.ceil((undoAction.expiresAt - Date.now()) / 60000)}m)
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Alternatives (P10: Name possible alternatives) */}
      {error.alternatives && error.alternatives.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setShowAlternatives(!showAlternatives)}
            className="text-sm font-medium underline hover:no-underline transition-all mb-3"
          >
            {showAlternatives ? 'Hide' : 'Show'} Alternative Options
          </button>

          {showAlternatives && (
            <div className="space-y-3">
              {error.alternatives.map((alternative, index) => (
                <div
                  key={index}
                  className="p-3 bg-white/30 rounded-lg border border-current"
                >
                  <div className="flex items-start space-x-3">
                    {alternative.icon && (
                      <span className="text-lg mt-1">{alternative.icon}</span>
                    )}
                    <div className="flex-1">
                      <h5 className="font-medium text-sm">
                        {alternative.title}
                      </h5>
                      <p className="text-xs opacity-90 mt-1">
                        {alternative.description}
                      </p>
                      <button
                        onClick={alternative.action}
                        className="text-xs underline hover:no-underline mt-2 font-medium"
                      >
                        Try this option
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between text-xs opacity-70 pt-4 border-t border-current">
        <div className="flex items-center space-x-4">
          {error.helpUrl && (
            <a
              href={error.helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 underline hover:no-underline"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Get Help</span>
            </a>
          )}

          {error.reportable && (
            <button
              onClick={() => {
                const email = 'support@vibecheck.app';
                const subject = `Error Report: ${error.title}`;
                const body = `Error ID: ${error.id}\nTimestamp: ${new Date(error.timestamp).toISOString()}\nCategory: ${error.category}\nMessage: ${error.message}\n\nContext:\n${JSON.stringify(error.context, null, 2)}`;
                window.open(
                  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                );
              }}
              className="underline hover:no-underline"
            >
              Report Issue
            </button>
          )}

          {process.env.NODE_ENV === 'development' && (
            <button
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="underline hover:no-underline"
            >
              {showTechnicalDetails ? 'Hide' : 'Show'} Technical Details
            </button>
          )}
        </div>

        <div className="text-right">
          <div>Error ID: {error.id}</div>
          {error.retryable && (
            <div className="text-green-600 font-medium mt-1">
              ✓ This issue can usually be resolved by trying again
            </div>
          )}
        </div>
      </div>

      {/* Technical Details (Development only) */}
      {process.env.NODE_ENV === 'development' && showTechnicalDetails && (
        <div className="mt-4 p-3 bg-black/10 rounded font-mono text-xs">
          <h5 className="font-semibold mb-2">Technical Details:</h5>
          <pre className="whitespace-pre-wrap overflow-auto max-h-32">
            {JSON.stringify(error.context, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

// P10: Hook for easy error display management
export function useConstructiveError() {
  const [currentError, setCurrentError] = useState<ConstructiveError | null>(
    null,
  );

  const showError = useCallback((error: ConstructiveError) => {
    setCurrentError(error);
  }, []);

  const dismissError = useCallback(() => {
    setCurrentError(null);
  }, []);

  const ErrorDisplay = currentError ? (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <ConstructiveErrorDisplay
        error={currentError}
        onDismiss={dismissError}
        className="max-h-[90vh] overflow-y-auto"
      />
    </div>
  ) : null;

  return {
    showError,
    dismissError,
    currentError,
    ErrorDisplay,
  };
}
