'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  X,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
} from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
  onClose: (id: string) => void;
}

export default function Toast({
  id,
  type,
  title,
  message,
  action,
  duration = 5000,
  onClose,
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose(id);
    }, 300); // Match exit animation duration
  }, [id, onClose]);

  useEffect(() => {
    // Fade in immediately
    setIsVisible(true);

    // Auto-close after duration (except for loading and error types)
    if (type !== 'loading' && type !== 'error' && duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, type, handleClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-400 flex-shrink-0" />;
      case 'warning':
        return (
          <AlertTriangle className="h-5 w-5 text-yellow-400 flex-shrink-0" />
        );
      case 'info':
        return <Info className="h-5 w-5 text-blue-400 flex-shrink-0" />;
      case 'loading':
        return (
          <Loader2 className="h-5 w-5 text-gray-400 flex-shrink-0 animate-spin" />
        );
      default:
        return null;
    }
  };

  const getContainerClasses = () => {
    const baseClasses =
      'rounded-lg p-4 shadow-lg border max-w-md w-full transform transition-all duration-300 ease-in-out';

    if (isClosing) {
      return `${baseClasses} translate-x-full opacity-0`;
    }

    if (!isVisible) {
      return `${baseClasses} translate-x-full opacity-0`;
    }

    const typeClasses = {
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      info: 'bg-blue-50 border-blue-200 text-blue-800',
      loading: 'bg-gray-50 border-gray-200 text-gray-800',
    };

    return `${baseClasses} translate-x-0 opacity-100 ${typeClasses[type]}`;
  };

  return (
    <div className={getContainerClasses()}>
      <div className="flex items-start">
        {getIcon()}
        <div className="ml-3 flex-1">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{title}</p>
              {message && <p className="text-sm opacity-90 mt-1">{message}</p>}
            </div>
            {type !== 'loading' && (
              <button
                onClick={handleClose}
                className="ml-3 flex-shrink-0 hover:opacity-70 transition-opacity"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {action && (
            <div className="mt-3">
              <button
                onClick={() => {
                  action.onClick();
                  handleClose();
                }}
                className="text-sm font-medium underline hover:no-underline transition-all"
              >
                {action.label}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
