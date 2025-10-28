'use client';

import { ReactNode } from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle, X } from 'lucide-react';
import {
  components,
  visualHierarchy,
  accessibility,
  getIconClasses,
} from '@/lib/design-system';

export type ConfirmationType =
  | 'destructive'
  | 'warning'
  | 'info'
  | 'confirmation';

interface ConfirmationDialogProps {
  isOpen: boolean;
  type?: ConfirmationType;
  title: string;
  message: string;
  details?: string;
  primaryAction: {
    label: string;
    onClick: () => void;
    loading?: boolean;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  onClose: () => void;
  children?: ReactNode;
}

export function ConfirmationDialog({
  isOpen,
  type = 'confirmation',
  title,
  message,
  details,
  primaryAction,
  secondaryAction,
  onClose,
  children,
}: ConfirmationDialogProps) {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'destructive':
        return (
          <AlertTriangle
            className={`${getIconClasses('large')} text-red-500`}
          />
        );
      case 'warning':
        return (
          <AlertCircle
            className={`${getIconClasses('large')} text-amber-500`}
          />
        );
      case 'info':
        return <Info className={`${getIconClasses('large')} text-blue-500`} />;
      case 'confirmation':
        return (
          <CheckCircle
            className={`${getIconClasses('large')} text-green-500`}
          />
        );
      default:
        return null;
    }
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'destructive':
        return {
          header: 'border-red-200 bg-red-50',
          title: 'text-red-800',
          message: 'text-red-700',
          primary: `${components.button.danger} ${accessibility.focus.default}`,
        };
      case 'warning':
        return {
          header: 'border-amber-200 bg-amber-50',
          title: 'text-amber-800',
          message: 'text-amber-700',
          primary: `bg-amber-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-amber-700 transition-colors duration-200 ${accessibility.focus.default}`,
        };
      case 'info':
        return {
          header: 'border-blue-200 bg-blue-50',
          title: 'text-blue-800',
          message: 'text-blue-700',
          primary: `bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-blue-700 transition-colors duration-200 ${accessibility.focus.default}`,
        };
      case 'confirmation':
        return {
          header: 'border-green-200 bg-green-50',
          title: 'text-green-800',
          message: 'text-green-700',
          primary: `${visualHierarchy.getButtonEmphasis('primary')} ${accessibility.focus.default}`,
        };
      default:
        return {
          header: 'border-gray-200 bg-gray-50',
          title: 'text-gray-800',
          message: 'text-gray-700',
          primary: `${visualHierarchy.getButtonEmphasis('primary')} ${accessibility.focus.default}`,
        };
    }
  };

  const typeStyles = getTypeStyles();

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleEscapeKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
      onKeyDown={handleEscapeKey}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-96 overflow-y-auto">
        {/* Header with icon and type styling */}
        <div className={`p-4 border-b ${typeStyles.header}`}>
          <div className="flex items-center space-x-3">
            {getIcon()}
            <div className="flex-1">
              <h3
                id="dialog-title"
                className={`text-lg font-semibold ${typeStyles.title}`}
              >
                {title}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close dialog"
            >
              <X className={getIconClasses('medium')} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p
            id="dialog-description"
            className={`text-sm ${typeStyles.message} mb-3`}
          >
            {message}
          </p>

          {details && (
            <p className="text-xs text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
              {details}
            </p>
          )}

          {children}
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 p-4 border-t border-gray-200">
          {secondaryAction && (
            <button
              onClick={secondaryAction.onClick}
              className={`${components.button.secondary} text-gray-700 border-gray-300 hover:bg-gray-50 ${accessibility.focus.default}`}
              disabled={primaryAction.loading}
            >
              {secondaryAction.label}
            </button>
          )}

          <button
            onClick={primaryAction.onClick}
            disabled={primaryAction.loading}
            className={`${typeStyles.primary} ${primaryAction.loading ? 'opacity-75 cursor-wait' : ''}`}
          >
            {primaryAction.loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white animate-spin rounded-full"></div>
                <span>Processing...</span>
              </div>
            ) : (
              primaryAction.label
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Convenience hooks for common confirmation types
export const useConfirmation = () => {
  const confirmDestruction = (
    title: string,
    message: string,
    onConfirm: () => void,
    details?: string,
  ) => {
    return {
      type: 'destructive' as const,
      title,
      message,
      details,
      primaryAction: {
        label: 'Delete',
        onClick: onConfirm,
      },
      secondaryAction: {
        label: 'Cancel',
        onClick: () => {},
      },
    };
  };

  const confirmAction = (
    title: string,
    message: string,
    onConfirm: () => void,
    actionLabel: string = 'Confirm',
  ) => {
    return {
      type: 'confirmation' as const,
      title,
      message,
      primaryAction: {
        label: actionLabel,
        onClick: onConfirm,
      },
      secondaryAction: {
        label: 'Cancel',
        onClick: () => {},
      },
    };
  };

  const warnUser = (
    title: string,
    message: string,
    onProceed: () => void,
    details?: string,
  ) => {
    return {
      type: 'warning' as const,
      title,
      message,
      details,
      primaryAction: {
        label: 'Proceed Anyway',
        onClick: onProceed,
      },
      secondaryAction: {
        label: 'Cancel',
        onClick: () => {},
      },
    };
  };

  return {
    confirmDestruction,
    confirmAction,
    warnUser,
  };
};

// Default export for backward compatibility
export default ConfirmationDialog;
