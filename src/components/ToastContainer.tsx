'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import Toast, { ToastType } from './Toast';

interface ToastData {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

interface ToastContextType {
  addToast: (toast: Omit<ToastData, 'id'>) => string;
  removeToast: (id: string) => void;
  clearAllToasts: () => void;
  showSuccess: (title: string, message?: string, duration?: number) => string;
  showError: (
    title: string,
    message?: string,
    action?: ToastData['action'],
  ) => string;
  showWarning: (title: string, message?: string, duration?: number) => string;
  showInfo: (title: string, message?: string, duration?: number) => string;
  showLoading: (title: string, message?: string) => string;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = useCallback((toast: Omit<ToastData, 'id'>) => {
    const id =
      Math.random().toString(36).substring(2) + Date.now().toString(36);
    const newToast = { ...toast, id };

    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods for common toast types
  const showSuccess = useCallback(
    (title: string, message?: string, duration = 4000) => {
      return addToast({ type: 'success', title, message, duration });
    },
    [addToast],
  );

  const showError = useCallback(
    (title: string, message?: string, action?: ToastData['action']) => {
      return addToast({ type: 'error', title, message, action, duration: 0 }); // Errors don't auto-dismiss
    },
    [addToast],
  );

  const showWarning = useCallback(
    (title: string, message?: string, duration = 6000) => {
      return addToast({ type: 'warning', title, message, duration });
    },
    [addToast],
  );

  const showInfo = useCallback(
    (title: string, message?: string, duration = 5000) => {
      return addToast({ type: 'info', title, message, duration });
    },
    [addToast],
  );

  const showLoading = useCallback(
    (title: string, message?: string) => {
      return addToast({ type: 'loading', title, message, duration: 0 }); // Loading toasts don't auto-dismiss
    },
    [addToast],
  );

  const contextValue: ToastContextType = {
    addToast,
    removeToast,
    clearAllToasts,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLoading,
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

interface ToastContainerProps {
  toasts: ToastData[];
  onRemove: (id: string) => void;
}

function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast {...toast} onClose={onRemove} />
        </div>
      ))}
    </div>
  );
}
