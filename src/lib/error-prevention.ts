import { useState, useCallback, useEffect, useRef } from 'react';

// =============================================================================
// P9: ERROR PREVENTION & RECOVERY SYSTEM
// Implements "Minimize Risk of Incorrect Operation" design principle
// =============================================================================

export const errorPrevention = {
  // Input validation states
  validation: {
    valid:
      'border-green-500 bg-green-50 focus:border-green-500 focus:ring-2 focus:ring-green-200',
    invalid:
      'border-red-500 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-200',
    warning:
      'border-amber-500 bg-amber-50 focus:border-amber-500 focus:ring-2 focus:ring-amber-200',
    checking:
      'border-blue-500 bg-blue-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-200',
  },

  // Confirmation requirements for actions
  confirmation: {
    destructive: {
      required: true,
      type: 'destructive' as const,
      icon: 'AlertTriangle',
      buttonStyle: 'bg-red-600 text-white hover:bg-red-700',
    },
    navigation: {
      required: false, // Only when unsaved changes exist
      type: 'warning' as const,
      icon: 'AlertCircle',
      buttonStyle: 'bg-amber-600 text-white hover:bg-amber-700',
    },
    submission: {
      required: false, // Only for important submissions
      type: 'confirmation' as const,
      icon: 'CheckCircle',
      buttonStyle: 'bg-green-600 text-white hover:bg-green-700',
    },
  },

  // Mode indicators to prevent wrong-mode errors
  modes: {
    indicators: {
      host: {
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        icon: '👩‍🏫',
        label: 'Host Mode',
      },
      participant: {
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: '🙋‍♂️',
        label: 'Student Mode',
      },
      scanning: {
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: '📱',
        label: 'Scanning Mode',
      },
      offline: {
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        icon: '📡',
        label: 'Offline Mode',
      },
    },
  },

  // Context preservation patterns
  context: {
    breadcrumbs: 'text-sm text-gray-500 flex items-center space-x-2 mb-4',
    progress: {
      container: 'flex items-center justify-between text-xs text-gray-500 mb-2',
      bar: 'w-full bg-gray-200 rounded-full h-1.5',
      fill: 'bg-purple-600 h-1.5 rounded-full transition-all duration-300',
    },
    statusBar:
      'fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2 text-xs text-gray-600',
  },

  // Auto-correction patterns
  autoCorrect: {
    input: {
      container: 'relative',
      suggestion:
        'absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-b-lg shadow-lg z-10',
      item: 'px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer',
    },
    spelling: {
      highlight: 'underline decoration-red-500 decoration-wavy',
      tooltip:
        'bg-red-50 border border-red-200 text-red-800 text-xs p-2 rounded shadow-lg',
    },
  },

  // Undo/Redo capabilities
  undo: {
    button:
      'text-sm text-blue-600 hover:text-blue-800 underline cursor-pointer',
    container: 'bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4',
    message: 'text-sm text-blue-800',
    actions: 'flex items-center space-x-3 mt-2',
  },

  // Distinguishable elements (prevent confusion)
  distinction: {
    similar: {
      // For buttons/actions that might be confused
      spacing: 'space-x-6', // Increase spacing between similar elements
      colors: {
        primary: 'bg-purple-600 text-white',
        secondary: 'bg-gray-600 text-white',
        danger: 'bg-red-600 text-white',
        success: 'bg-green-600 text-white',
      },
      shapes: {
        rounded: 'rounded-lg',
        square: 'rounded-none',
        pill: 'rounded-full',
      },
    },
  },
} as const;

// Helper function to determine if an action requires confirmation
export const requiresConfirmation = (
  action: 'delete' | 'leave' | 'reset' | 'submit' | 'navigate',
): boolean => {
  const confirmationMap = {
    delete: true,
    leave: false, // Only if unsaved changes
    reset: true,
    submit: false, // Only for critical submissions
    navigate: false, // Only if unsaved changes
  };

  return confirmationMap[action] || false;
};

// Helper to get appropriate error recovery actions
export const getErrorRecovery = (
  errorType: 'network' | 'validation' | 'permission' | 'notfound' | 'generic',
) => {
  const recoveryActions = {
    network: [
      { label: 'Try Again', type: 'retry' as const },
      { label: 'Work Offline', type: 'offline' as const },
      { label: 'Go Back', type: 'navigate' as const },
    ],
    validation: [
      { label: 'Fix Errors', type: 'edit' as const },
      { label: 'Clear Form', type: 'reset' as const },
      { label: 'Get Help', type: 'help' as const },
    ],
    permission: [
      { label: 'Login', type: 'auth' as const },
      { label: 'Request Access', type: 'request' as const },
      { label: 'Go Back', type: 'navigate' as const },
    ],
    notfound: [
      { label: 'Go Home', type: 'navigate' as const },
      { label: 'Search', type: 'search' as const },
      { label: 'Create New', type: 'create' as const },
    ],
    generic: [
      { label: 'Try Again', type: 'retry' as const },
      { label: 'Go Back', type: 'navigate' as const },
      { label: 'Report Issue', type: 'report' as const },
    ],
  };

  return recoveryActions[errorType] || recoveryActions.generic;
};

// Hook for tracking user context and preventing loss of work
export const useContextPreservation = () => {
  const preserveContext = (data: Record<string, unknown>) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(
        'vibecheck_context',
        JSON.stringify({
          ...data,
          timestamp: Date.now(),
        }),
      );
    }
  };

  const restoreContext = () => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('vibecheck_context');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Only restore if context is recent (within 1 hour)
          if (Date.now() - parsed.timestamp < 3600000) {
            return parsed;
          }
        } catch {
          // Invalid JSON, ignore
        }
      }
    }
    return null;
  };

  const clearContext = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('vibecheck_context');
    }
  };

  return {
    preserveContext,
    restoreContext,
    clearContext,
  };
};

// Utility to validate common input patterns and provide suggestions
export const validateInput = (
  value: string,
  type: 'sessionId' | 'classCode' | 'userId',
) => {
  const validators = {
    sessionId: (val: string) => {
      if (!val) return { valid: false, message: 'Session ID is required' };
      if (val.length !== 5)
        return {
          valid: false,
          message: 'Session ID must be exactly 5 characters',
        };
      if (!/^[A-Z0-9]+$/.test(val))
        return {
          valid: false,
          message: 'Session ID must be uppercase letters and numbers only',
        };
      return { valid: true };
    },
    classCode: (val: string) => {
      if (!val) return { valid: false, message: 'Class code is required' };
      if (val.length !== 5)
        return {
          valid: false,
          message: 'Class code must be exactly 5 characters',
        };
      if (!/^[A-Z0-9]+$/.test(val))
        return {
          valid: false,
          message: 'Class code must be uppercase letters and numbers only',
        };
      return { valid: true };
    },
    userId: (val: string) => {
      if (!val) return { valid: false, message: 'User ID is required' };
      if (val.length < 3)
        return {
          valid: false,
          message: 'User ID must be at least 3 characters',
        };
      return { valid: true };
    },
  };

  return validators[type](value);
};

// Debounced validation to prevent excessive validation calls
export const useDebounceValidation = (
  validator: (value: string) => { valid: boolean; message?: string },
  delay: number = 300,
) => {
  const [validationState, setValidationState] = useState<{
    valid: boolean;
    message?: string;
    isValidating: boolean;
  }>({ valid: true, isValidating: false });

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const validate = useCallback(
    (value: string) => {
      setValidationState((prev) => ({ ...prev, isValidating: true }));

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        const result = validator(value);
        setValidationState({
          valid: result.valid,
          message: result.message,
          isValidating: false,
        });
      }, delay);
    },
    [validator, delay],
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    validationState,
    validate,
  };
};

export {
  ConfirmationDialog,
  useConfirmation,
} from '@/components/ConfirmationDialog';
