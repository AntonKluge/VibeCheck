'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { QrCode, ArrowLeft, RefreshCw, Pause, Play, X } from 'lucide-react';
import VibeHeatMap from '@/components/VibeHeatMap';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import { SessionData } from '@/types';
import {
  components,
  terminology,
  getIconClasses,
  emphasis,
  visualHierarchy,
  accessibility,
} from '@/lib/design-system';
import {
  errorPrevention,
  getErrorRecovery,
  useContextPreservation,
} from '@/lib/error-prevention';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
// import ShortcutHelper from '@/components/ShortcutHelper';
import ContextMenu, { hostContextMenuItems } from '@/components/ContextMenu';
import { ConfirmationDialog } from '@/components/ConfirmationDialog';
import { MetricsClient } from '@/lib/metrics-client';

export default function SessionHostPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  const abortControllerRef = useRef<AbortController | null>(null);

  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [showQRCode, setShowQRCode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isPollingPaused, setIsPollingPaused] = useState(false);
  const [loadingCancelled, setLoadingCancelled] = useState(false);

  // P9: Enhanced error prevention state
  const [connectionStatus, setConnectionStatus] = useState<
    'connected' | 'connecting' | 'disconnected'
  >('connecting');
  const [showLeaveConfirmation, setShowLeaveConfirmation] = useState(false);
  const [lastSuccessfulUpdate, setLastSuccessfulUpdate] = useState<number>(
    Date.now(),
  );
  const [retryAttempts, setRetryAttempts] = useState(0);

  // P9: Context preservation for recovery
  const { preserveContext, clearContext } = useContextPreservation();

  const fetchSessionData = useCallback(async () => {
    if (loadingCancelled) return;

    console.log(`[Host] Fetching session data: ${sessionId}`);
    setConnectionStatus('connecting');

    abortControllerRef.current = new AbortController();

    try {
      console.log(
        `[Host] Making API request to /api/sessions?sessionId=${sessionId}`,
      );
      const response = await fetch(`/api/sessions?sessionId=${sessionId}`, {
        signal: abortControllerRef.current.signal,
      });

      console.log(`[Host] API response status: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log(`[Host] Session data received for ${sessionId}:`, {
          stats: data.stats,
          eventsCount: data.recentEvents?.length || 0,
          participantCount: data.session?.participantCount || 0,
          timestamp: new Date().toISOString(),
        });

        // Check if the participant count has changed
        if (data.session?.participantCount !== sessionData?.session?.participantCount) {
          MetricsClient.logParticipantCount(data.session?.participantCount || 0);
        }

        // Validate data structure before setting
        if (data.stats && data.session && Array.isArray(data.recentEvents)) {
          setSessionData(data);
          setError('');
          setConnectionStatus('connected');
          setLastSuccessfulUpdate(Date.now());
          setRetryAttempts(0);
        } else {
          console.error(`[Host] Invalid session data structure:`, data);
          setError('Invalid data received from server');
          setConnectionStatus('disconnected');
        }

        // P9: Preserve context on successful update
        preserveContext({
          sessionId,
          lastUpdate: Date.now(),
          participantCount: data.session.participantCount,
        });
      } else if (response.status === 404) {
        console.warn(`[Host] Session not found: ${sessionId}`);
        setError('Class not found');
        setConnectionStatus('disconnected');
      } else {
        console.error(`[Host] API error: ${response.status}`);
        setError('Cannot load class data');
        setConnectionStatus('disconnected');
        setRetryAttempts((prev) => prev + 1);
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('[Host] Request cancelled by user');
        return;
      }
      console.error(`[Host] Network error:`, error);
      setError('Cannot connect to server');
      setConnectionStatus('disconnected');
      setRetryAttempts((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  }, [sessionId, loadingCancelled, preserveContext]);

  const handleCancelLoading = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setLoadingCancelled(true);
    setLoading(false);
    setError('Loading cancelled');
  };

  const handleTogglePolling = useCallback(() => {
    setIsPollingPaused(!isPollingPaused);
  }, [isPollingPaused]);

  const performNavigation = useCallback(() => {
    console.log('[Host] Navigating to home');
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    clearContext(); // Clear preserved context on intentional navigation
    router.push('/');
  }, [clearContext, router]);

  // Initial data fetch - separate from polling
  useEffect(() => {
    if (sessionId && !loadingCancelled) {
      fetchSessionData();
    }
  }, [sessionId, loadingCancelled, fetchSessionData]);

  // Polling interval - independent of initial fetch
  useEffect(() => {
    if (sessionId && !loadingCancelled) {
      const interval = setInterval(() => {
        if (!isPollingPaused && !loadingCancelled) {
          console.log(
            '[Host] Polling interval triggered - fetching session data',
          );
          fetchSessionData();
        } else {
          console.log('[Host] Polling skipped:', {
            isPollingPaused,
            loadingCancelled,
          });
        }
      }, 2000);

      return () => {
        clearInterval(interval);
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      };
    }
  }, [sessionId, isPollingPaused, loadingCancelled, fetchSessionData]);

  useEffect(() => {
    if (sessionId) {
      MetricsClient.initialize(sessionId, sessionId);
    }
  }, [sessionId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // P9: Prevent shortcuts when confirmation dialogs are open
      if (showLeaveConfirmation) return;

      if (event.key === 'Escape') {
        if (showQRCode) {
          setShowQRCode(false);
        } else {
          // P9: Check for active session before navigation
          if (sessionData && sessionData.session.participantCount > 0) {
            setShowLeaveConfirmation(true);
          } else {
            performNavigation();
          }
        }
      }
      if (event.key === ' ' && !showQRCode) {
        event.preventDefault();
        handleTogglePolling();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    showQRCode,
    showLeaveConfirmation,
    sessionData,
    handleTogglePolling,
    performNavigation,
  ]);

  const handleBack = () => {
    console.log('[Host] Back button clicked');

    // P9: Show confirmation if session is active with participants
    if (sessionData && sessionData.session.participantCount > 0) {
      setShowLeaveConfirmation(true);
    } else {
      performNavigation();
    }
  };

  const handleShowQRCode = () => {
    setShowQRCode(true);
  };

  const handleCloseQRCode = () => {
    setShowQRCode(false);
  };

  // P7: Copy session link for quick sharing
  const handleCopyLink = async () => {
    const sessionUrl = `${window.location.origin}/session/${sessionId}`;
    try {
      await navigator.clipboard.writeText(sessionUrl);
      console.log('Session link copied to clipboard');
    } catch (error) {
      console.error('Failed to copy session link:', error);
    }
  };

  const shortcuts = [
    {
      key: 'q',
      description: 'Show/hide QR code',
      callback: () => setShowQRCode(!showQRCode),
    },
    {
      key: 'r',
      description: 'Refresh session data',
      callback: fetchSessionData,
    },
    {
      key: 'Escape',
      description: 'Go back to home',
      callback: handleBack,
    },
    {
      key: 'c',
      ctrlKey: true,
      description: 'Copy session link',
      callback: handleCopyLink,
    },
  ];

  useKeyboardShortcuts({ shortcuts });

  // P7: Context menu for right-click shortcuts
  const contextMenuItems = hostContextMenuItems({
    onRefresh: fetchSessionData,
    onShowQR: handleShowQRCode,
    onCopyLink: handleCopyLink,
    onGoHome: handleBack,
  });

  if (loading && !loadingCancelled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className={`${emphasis.hierarchy.muted.text} text-white mb-4`}>
            {terminology.status.loading}
          </p>
          <button
            onClick={handleCancelLoading}
            className={`${components.button.secondary} text-white border-white/20 hover:bg-white/10`}
          >
            <X className={getIconClasses('small')} />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    const isConnectionError =
      error.includes('connect') || error.includes('server');
    const isNotFoundError =
      error.includes('not found') || error.includes('Class not found');
    const isCancelledError = error.includes('cancelled');

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          {isCancelledError ? (
            <>
              <div className="text-6xl mb-4">⏸️</div>
              <h1
                className={`text-2xl font-bold text-white mb-2 ${emphasis.hierarchy.primary.text}`}
              >
                Loading Stopped
              </h1>
              <p
                className={`text-white/80 mb-6 ${emphasis.hierarchy.secondary.text}`}
              >
                You cancelled the loading process
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setLoadingCancelled(false);
                    setError('');
                    setLoading(true);
                    fetchSessionData();
                  }}
                  className={`w-full ${visualHierarchy.getButtonEmphasis('primary')} ${accessibility.focus.default}`}
                >
                  Try Loading Again
                </button>
                <button
                  onClick={handleBack}
                  className={`w-full ${visualHierarchy.getButtonEmphasis('secondary')} ${accessibility.focus.default}`}
                >
                  Go Back
                </button>
              </div>
            </>
          ) : isConnectionError ? (
            <>
              <div className="text-6xl mb-4">📡</div>
              <h1
                className={`text-2xl font-bold text-white mb-2 ${emphasis.hierarchy.critical.text}`}
              >
                Connection Issue
              </h1>
              <p
                className={`text-white/80 mb-4 ${emphasis.hierarchy.secondary.text}`}
              >
                Having trouble connecting to the server
              </p>
              {/* P9: Enhanced error recovery with context */}
              {retryAttempts > 0 && (
                <p className="text-amber-200 text-sm mb-4">
                  Attempted {retryAttempts} time{retryAttempts > 1 ? 's' : ''} •
                  Last successful connection:{' '}
                  {new Date(lastSuccessfulUpdate).toLocaleTimeString()}
                </p>
              )}
              <div className="space-y-3">
                {getErrorRecovery('network').map((action, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      switch (action.type) {
                        case 'retry':
                          fetchSessionData();
                          break;
                        case 'navigate':
                          performNavigation();
                          break;
                        case 'offline':
                          // Could implement offline mode
                          console.log('Offline mode not implemented');
                          break;
                      }
                    }}
                    className={`w-full ${
                      index === 0
                        ? visualHierarchy.getButtonEmphasis('primary')
                        : visualHierarchy.getButtonEmphasis('secondary')
                    } ${accessibility.focus.default}`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </>
          ) : isNotFoundError ? (
            <>
              <div className="text-6xl mb-4">🔍</div>
              <h1
                className={`text-2xl font-bold text-white mb-2 ${emphasis.hierarchy.primary.text}`}
              >
                Class Expired
              </h1>
              <p
                className={`text-white/80 mb-6 ${emphasis.hierarchy.secondary.text}`}
              >
                This class session is no longer active
              </p>
              <button
                onClick={handleBack}
                className={`w-full ${visualHierarchy.getButtonEmphasis('primary')} ${accessibility.focus.default}`}
              >
                Create New Class
              </button>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">😕</div>
              <h1
                className={`text-2xl font-bold text-white mb-2 ${emphasis.hierarchy.primary.text}`}
              >
                Something went wrong
              </h1>
              <p
                className={`text-white/80 mb-6 ${emphasis.hierarchy.secondary.text}`}
              >
                {error}
              </p>
              <div className="space-y-3">
                <button
                  onClick={fetchSessionData}
                  className={`w-full ${visualHierarchy.getButtonEmphasis('primary')} ${accessibility.focus.default}`}
                >
                  Try Again
                </button>
                <button
                  onClick={handleBack}
                  className={`w-full ${visualHierarchy.getButtonEmphasis('secondary')} ${accessibility.focus.default}`}
                >
                  Go Back
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (!sessionData) {
    return null;
  }

  return (
    <div
      data-testid="host-page"
      className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700"
    >
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button
              onClick={handleBack}
              data-testid="back-btn"
              className={`${components.button.icon} mr-4 ${accessibility.focus.default}`}
              title={`${terminology.actions.back} (Esc)`}
              aria-label={terminology.actions.back}
            >
              <ArrowLeft className={getIconClasses('large')} />
            </button>
            <div>
              <div className="flex items-center space-x-3">
                <h1
                  className={`text-2xl font-bold text-white ${emphasis.hierarchy.primary.text}`}
                >
                  {terminology.concepts.session}
                </h1>
                {/* P9: Connection status indicator */}
                <div
                  className={`px-2 py-1 rounded-full text-xs font-medium border ${errorPrevention.modes.indicators.host.color}`}
                >
                  <span className="mr-1">
                    {errorPrevention.modes.indicators.host.icon}
                  </span>
                  {errorPrevention.modes.indicators.host.label}
                </div>
                <div
                  className={`w-2 h-2 rounded-full ${
                    connectionStatus === 'connected'
                      ? 'bg-green-500'
                      : connectionStatus === 'connecting'
                        ? 'bg-yellow-500 animate-pulse'
                        : 'bg-red-500'
                  }`}
                  title={`Connection: ${connectionStatus}`}
                ></div>
              </div>
              <p
                className={`text-sm ${emphasis.hierarchy.muted.text} text-white/60`}
                data-testid="session-details"
              >
                Session ID: <span data-testid="session-id">{sessionId}</span>
                {retryAttempts > 0 && (
                  <span
                    className="ml-2 text-amber-300"
                    data-testid="retry-count"
                  >
                    • {retryAttempts} retry{retryAttempts > 1 ? 's' : ''}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleTogglePolling}
              data-testid="toggle-polling-btn"
              className="text-white p-3 px-4 bg-white/5 hover:bg-white/15 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/30"
              title={
                isPollingPaused
                  ? 'Resume auto-refresh (Space)'
                  : 'Pause auto-refresh (Space)'
              }
              aria-label={
                isPollingPaused ? 'Resume auto-refresh' : 'Pause auto-refresh'
              }
            >
              {isPollingPaused ? (
                <Play className={getIconClasses('medium')} />
              ) : (
                <Pause className={getIconClasses('medium')} />
              )}
            </button>

            <button
              onClick={fetchSessionData}
              data-testid="refresh-btn"
              className="text-white p-3 px-4 bg-white/5 hover:bg-white/15 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/30"
              title={terminology.actions.refresh}
              aria-label={terminology.actions.refresh}
            >
              <RefreshCw className={getIconClasses('medium')} />
            </button>

            <button
              onClick={handleShowQRCode}
              data-testid="show-qr-btn"
              className={`
                ${components.button.primary} 
                flex items-center space-x-2
                ${accessibility.focus.default}
              `}
              aria-label={terminology.actions.share}
            >
              <QrCode className={getIconClasses('medium')} />
              <span>{terminology.actions.share}</span>
            </button>
          </div>
        </div>

        {isPollingPaused && (
          <div className="mb-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3 text-center">
            <p className="text-yellow-100 text-sm flex items-center justify-center space-x-2">
              <RefreshCw className="h-4 w-4" />
              <span>Auto-refresh paused • Press Space or click</span>
              <Play className="h-4 w-4" />
              <span>to resume</span>
            </p>
          </div>
        )}

        <ContextMenu items={contextMenuItems} className="max-w-4xl mx-auto">
          <VibeHeatMap
            data-testid="vibe-heatmap"
            stats={sessionData.stats}
            recentEvents={sessionData.recentEvents}
            participantCount={sessionData.session.participantCount}
          />
        </ContextMenu>

        <div
          className="max-w-2xl mx-auto mt-8 text-center"
          data-testid="status-section"
        >
          {sessionData.session.participantCount === 0 ? (
            <div
              className="rounded-lg p-6 bg-white/10 border border-white/20 backdrop-blur-sm"
              data-testid="no-participants-status"
            >
              <QrCode className="h-8 w-8 text-white mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Ready to start!
              </h3>
              <p className="text-white/80 mb-4">
                Share your class code to let students join
              </p>
              <button
                onClick={handleShowQRCode}
                data-testid="share-code-btn"
                className={`${components.button.primary} ${accessibility.focus.default}`}
              >
                Share Code Now
              </button>
            </div>
          ) : sessionData.session.participantCount < 5 ? (
            <div
              className={`rounded-lg p-6 ${emphasis.states.success.background} `}
            >
              <div className="flex items-center justify-center mb-3">
                <div
                  className={`px-3 py-1 rounded-full text-m font-semibold ${emphasis.states.success.background} ${emphasis.states.success.text}`}
                >
                  {sessionData.session.participantCount} connected
                </div>
              </div>
              <h3
                className={`text-xl font-semibold text-black mb-2 ${emphasis.hierarchy.primary.text}`}
              >
                Students are joining!
              </h3>
              <p className={`text-black ${emphasis.hierarchy.secondary.text}`}>
                Check-in responses will appear above as students share their
                feelings
              </p>
            </div>
          ) : (
            <div
              className={`rounded-lg p-6 ${emphasis.hierarchy.muted.background} bg-purple-500/20`}
            >
              <div className="flex items-center justify-center mb-3">
                <div className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {sessionData.session.participantCount} students active
                </div>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Class is engaged!
              </h3>
              <p className="text-white/80">
                Monitor the feedback above to gauge understanding and energy
                levels
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-white/40 text-xs">
            Keyboard shortcuts: Esc (back/close) • Space (pause/resume updates)
          </p>
        </div>
      </div>

      {showQRCode && (
        <QRCodeDisplay sessionId={sessionId} onClose={handleCloseQRCode} />
      )}

      {/* P9: Confirmation dialog for leaving active session */}
      <ConfirmationDialog
        isOpen={showLeaveConfirmation}
        type="warning"
        title="Leave Active Class?"
        message={`You have ${sessionData?.session.participantCount || 0} students currently connected. Leaving will end the class session for everyone.`}
        primaryAction={{
          label: 'Leave Class',
          onClick: () => {
            setShowLeaveConfirmation(false);
            performNavigation();
          },
        }}
        secondaryAction={{
          label: 'Stay in Class',
          onClick: () => setShowLeaveConfirmation(false),
        }}
        onClose={() => setShowLeaveConfirmation(false)}
      />
    </div>
  );
}
