'use client';

import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import {
  components,
  visualHierarchy,
  accessibility,
} from '@/lib/design-system';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * P8-compliant error boundary that provides clear exits when components crash
 */
export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ErrorBoundary] Component crashed:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  // P8: Provide multiple exit options
  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleTryAgain = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 max-w-md w-full text-center">
            <div className="mb-6">
              <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-white mb-2">
                Something went wrong
              </h1>
              <p className="text-white/80 text-sm">
                The page encountered an unexpected error. Don&apos;t worry -
                your data is safe.
              </p>
            </div>

            {/* P8: Multiple exit options */}
            <div className="space-y-3">
              <button
                onClick={this.handleTryAgain}
                className={`w-full ${visualHierarchy.getButtonEmphasis('primary')} ${accessibility.focus.default}`}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </button>

              <button
                onClick={this.handleReload}
                className={`w-full ${components.button.secondary} text-white border-white/20 hover:bg-white/10`}
              >
                Reload Page
              </button>

              <button
                onClick={this.handleGoHome}
                className={`w-full ${components.button.secondary} text-white border-white/20 hover:bg-white/10`}
              >
                <Home className="h-4 w-4 mr-2" />
                Go to Home
              </button>
            </div>

            {/* P8: Technical details for advanced users (collapsible) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="text-white/60 text-xs cursor-pointer hover:text-white/80">
                  Technical Details
                </summary>
                <div className="mt-2 text-xs text-white/40 font-mono break-all">
                  <p className="mb-2">{this.state.error.message}</p>
                  <pre className="text-xs bg-black/20 p-2 rounded overflow-auto max-h-32">
                    {this.state.error.stack}
                  </pre>
                </div>
              </details>
            )}

            <p className="text-white/40 text-xs mt-4">
              If this keeps happening, try refreshing your browser
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
