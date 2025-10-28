'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, X, AlertTriangle, Zap } from 'lucide-react';
import VibeButtons, { VibeButtonsRef } from '@/components/VibeButtons';
import ShortcutHelper from '@/components/ShortcutHelper';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { VibeType, ActionHistory } from '@/types';
import { getOrCreateSessionId } from '@/lib/utils';
import {
  components,
  terminology,
  getIconClasses,
  accessibility,
} from '@/lib/design-system';
import { useConstructiveError } from '@/components/ConstructiveErrorDisplay';
import { useToast } from '@/components/ToastContainer';
import {
  ErrorHandler,
  createConnectionError,
  createSessionNotFoundError,
} from '@/lib/error-handling';
import {
  MetricsClient,
  setupOnlineMetrics,
  useKeyboardMetrics,
} from '@/lib/metrics-client';

export default function SessionParticipantPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  const vibeButtonsRef = useRef<VibeButtonsRef>(null);
  // Separate abort controllers for different operations
  const sessionCheckAbortControllerRef = useRef<AbortController | null>(null);
  const vibeSubmissionAbortControllerRef = useRef<AbortController | null>(null);

  const [userId] = useState(() => getOrCreateSessionId());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [sessionExists, setSessionExists] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmissionFeedback, setShowSubmissionFeedback] = useState(false);
  const [loadingCancelled, setLoadingCancelled] = useState(false);
  const [submissionCancelled, setSubmissionCancelled] = useState(false);
  const submissionTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Cooldown state for tracking rate limits per vibe type
  const [cooldowns, setCooldowns] = useState<
    Record<VibeType, { endTime: number; timeRemaining: number } | null>
  >({
    'thumbs-up': null,
    confused: null,
    sleepy: null,
  });
  const cooldownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // P10: Constructive error handling
  const { showError, ErrorDisplay } = useConstructiveError();
  const toast = useToast();

  // Metrics tracking
  const { logKeyboardVote } = useKeyboardMetrics();

  // Function to start cooldown for a specific vibe type
  const startCooldown = useCallback(
    (vibeType: VibeType, timeInSeconds: number) => {
      const endTime = Date.now() + timeInSeconds * 1000;
      setCooldowns((prev) => ({
        ...prev,
        [vibeType]: {
          endTime,
          timeRemaining: timeInSeconds,
        },
      }));

      // Start or restart the cooldown update interval
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }

      cooldownIntervalRef.current = setInterval(() => {
        setCooldowns((prev) => {
          const updated = { ...prev };
          let hasActiveCooldowns = false;

          for (const vibe of Object.keys(updated) as VibeType[]) {
            if (updated[vibe]) {
              const remaining = Math.max(
                0,
                Math.ceil((updated[vibe]!.endTime - Date.now()) / 1000),
              );
              if (remaining > 0) {
                updated[vibe] = {
                  ...updated[vibe]!,
                  timeRemaining: remaining,
                };
                hasActiveCooldowns = true;
              } else {
                updated[vibe] = null;
              }
            }
          }

          // Clear interval if no active cooldowns
          if (!hasActiveCooldowns && cooldownIntervalRef.current) {
            clearInterval(cooldownIntervalRef.current);
            cooldownIntervalRef.current = null;
          }

          return updated;
        });
      }, 1000);
    },
    [],
  );

  // Cleanup cooldown interval on unmount
  useEffect(() => {
    return () => {
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    console.log(`[ParticipantPage] Page loaded for session: ${sessionId}`);
    console.log(`[ParticipantPage] Current URL: ${window.location.href}`);
    console.log(`[ParticipantPage] Generated user ID: ${userId}`);

    // Initialize metrics client
    MetricsClient.initialize(sessionId, userId);

    // Log app start and page view
    MetricsClient.logAppStart();
    MetricsClient.logPageView('session_participant', window.location.href);
  }, [sessionId, userId]);

  // Set up online/offline tracking
  useEffect(() => {
    const cleanupOnlineMetrics = setupOnlineMetrics();
    return cleanupOnlineMetrics;
  }, []);

  // Ping mechanism to track active participants
  useEffect(() => {
    let pingInterval: NodeJS.Timeout | null = null;

    const sendPing = async () => {
      try {
        console.log(
          `[Participant] Sending ping for session: ${sessionId}, user: ${userId}`,
        );

        const response = await fetch('/api/ping', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sessionId,
            userId,
          }),
        });

        if (response.ok) {
          console.log(`[Participant] Ping sent successfully`);
        } else {
          console.warn(
            `[Participant] Ping failed with status: ${response.status}`,
          );
        }
      } catch (error) {
        console.error(`[Participant] Ping error:`, error);
      }
    };

    // Only start pinging if session exists and page is active
    if (sessionExists && !loading && !error) {
      console.log(
        `[Participant] Starting ping mechanism for session: ${sessionId}`,
      );

      // Send initial ping immediately
      sendPing();

      // Set up interval to ping every 10 seconds
      pingInterval = setInterval(sendPing, 10000);
    }

    // Cleanup interval on unmount or when conditions change
    return () => {
      if (pingInterval) {
        console.log(
          `[Participant] Stopping ping mechanism for session: ${sessionId}`,
        );
        clearInterval(pingInterval);
      }
    };
  }, [sessionExists, loading, error, sessionId, userId]);

  useEffect(() => {
    const checkSession = async () => {
      if (loadingCancelled) return;

      console.log(`[Participant] Checking session: ${sessionId}`);

      sessionCheckAbortControllerRef.current = new AbortController();

      try {
        console.log(
          `[Participant] Making API request to /api/sessions?sessionId=${sessionId}`,
        );
        const response = await fetch(`/api/sessions?sessionId=${sessionId}`, {
          signal: sessionCheckAbortControllerRef.current.signal,
        });

        console.log(`[Participant] API response status: ${response.status}`);

        if (response.ok) {
          const data = await response.json();
          console.log(`[Participant] Session found successfully:`, data);
          setSessionExists(true);

          // Log successful session join only once per session
          if (!sessionExists) {
            MetricsClient.logSessionJoin('code', sessionId);
          }
        } else if (response.status === 404) {
          console.warn(`[Participant] Session not found: ${sessionId}`);
          // P10: Show constructive error for session not found
          const constructiveError = createSessionNotFoundError(sessionId, {
            userAction: 'Joining class',
            url: window.location.href,
          });
          showError(constructiveError);
          setError(
            'Class not found. The class may have ended or the link is no longer valid.',
          );
        } else {
          console.error(`[Participant] API error: ${response.status}`);
          // P10: Show constructive error for connection issues
          const constructiveError = createConnectionError({
            userAction: 'Connecting to class',
            sessionId,
          });
          showError(constructiveError);
          setError('Cannot connect to class.');
        }
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('[Participant] Session check cancelled by user');
          return;
        }
        console.error(`[Participant] Network error:`, error);
        // P10: Show constructive error for network issues
        const constructiveError = createConnectionError({
          userAction: 'Connecting to server',
          sessionId,
        });
        showError(constructiveError);
        setError('Cannot connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    if (sessionId && !loadingCancelled) {
      console.log(`[Participant] Starting session check for: ${sessionId}`);
      checkSession();
    }

    return () => {
      if (sessionCheckAbortControllerRef.current) {
        sessionCheckAbortControllerRef.current.abort();
      }
    };
  }, [sessionId, loadingCancelled, showError]);

  const handleCancelLoading = () => {
    if (sessionCheckAbortControllerRef.current) {
      sessionCheckAbortControllerRef.current.abort();
    }
    setLoadingCancelled(true);
    setLoading(false);
    setError('Loading cancelled');
  };

  const handleVibeSelect = useCallback(
    async (vibeType: VibeType) => {
      if (submitting || submissionCancelled) return;

      console.log(
        `[Participant] Submitting vibe: ${vibeType} for session: ${sessionId}`,
      );
      setSubmitting(true);
      setSubmissionCancelled(false);
      setError('');
      setShowSubmissionFeedback(false);

      // Set timer to show feedback after 500ms if still submitting
      submissionTimerRef.current = setTimeout(() => {
        if (submitting) {
          setShowSubmissionFeedback(true);
        }
      }, 500);

      // P10: Record action for potential undo
      const actionId = Math.random().toString(36).substring(7);
      const action: ActionHistory = {
        id: actionId,
        type: 'vibe-submission',
        description: `Submitted ${vibeType} response`,
        timestamp: Date.now(),
        data: { sessionId, vibeType, userId },
        undoable: true,
      };
      ErrorHandler.recordAction(action);

      const submissionController = new AbortController();
      vibeSubmissionAbortControllerRef.current = submissionController;

      try {
        const payload = {
          sessionId,
          vibeType,
          userId,
        };

        console.log(`[Participant] Sending vibe payload:`, payload);

        const response = await fetch('/api/vibes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          signal: submissionController.signal,
        });

        console.log(
          `[Participant] Vibe submission response status: ${response.status}`,
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error(`[Participant] Vibe submission failed:`, errorData);

          // Handle different error types appropriately
          if (response.status === 404) {
            throw new Error('Class session not found. It may have ended.');
          } else if (response.status === 429) {
            // Rate limiting - start cooldown for this specific vibe type
            const timeRemaining = errorData.details?.timeRemaining || 300;
            const minutes = Math.ceil(timeRemaining / 60);
            const message = `Please wait ${minutes} minute${minutes > 1 ? 's' : ''} before submitting this response again.`;

            // Start cooldown for the submitted vibe type
            startCooldown(vibeType, timeRemaining);

            toast.showWarning('Too many submissions!', message);

            return; // Don't throw error, just return
          } else if (response.status >= 500) {
            throw new Error('Server error. Please try again.');
          } else {
            throw new Error(
              errorData.error ||
                'Failed to submit response. Check your connection.',
            );
          }
        }

        const result = await response.json();
        console.log(`[Participant] Vibe submitted successfully:`, result);

        // Vote logging is handled in VibeButtons component

        // Start cooldown after 1 second to let the send animation play first
        setTimeout(() => {
          // Rate limit is 5 minutes (300 seconds) - same as server-side default
          const cooldownSeconds = 5 * 60; // 5 minutes
          startCooldown(vibeType, cooldownSeconds);

          // Clear cooldown for opposite vote type when votes cancel each other out
          if (vibeType === 'thumbs-up') {
            // Clear confused cooldown when voting thumbs-up
            setCooldowns((prev) => ({
              ...prev,
              confused: null,
            }));
            console.log(
              `[Participant] Cleared confused cooldown due to thumbs-up vote`,
            );
          } else if (vibeType === 'confused') {
            // Clear thumbs-up cooldown when voting confused
            setCooldowns((prev) => ({
              ...prev,
              'thumbs-up': null,
            }));
            console.log(
              `[Participant] Cleared thumbs-up cooldown due to confused vote`,
            );
          }
        }, 1000);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('[Participant] Submission cancelled by user');
          return;
        }
        console.error(`[Participant] Error submitting vibe:`, err);
        setError(
          err instanceof Error ? err.message : 'Failed to submit response',
        );
      } finally {
        if (submissionTimerRef.current) {
          clearTimeout(submissionTimerRef.current);
          submissionTimerRef.current = null;
        }
        setSubmitting(false);
        setShowSubmissionFeedback(false);
      }
    },
    [submitting, submissionCancelled, sessionId, userId, startCooldown, toast],
  );

  const handleCancelSubmission = () => {
    if (vibeSubmissionAbortControllerRef.current) {
      vibeSubmissionAbortControllerRef.current.abort();
    }
    setSubmissionCancelled(true);
    setSubmitting(false);
  };

  const handleRetry = () => {
    setError('');
    setSubmissionCancelled(false);
  };

  const handleBack = useCallback(() => {
    // Cancel both operations when navigating away
    if (sessionCheckAbortControllerRef.current) {
      sessionCheckAbortControllerRef.current.abort();
    }
    if (vibeSubmissionAbortControllerRef.current) {
      vibeSubmissionAbortControllerRef.current.abort();
    }

    // Log session leave when user explicitly navigates back
    MetricsClient.logSessionLeave('navigation');
    router.push('/');
  }, [router]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleBack();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleBack]);

  // Track session leave events
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Log session leave on page unload/refresh
      MetricsClient.logSessionLeave('close');
    };

    const handlePageHide = () => {
      // Log session leave when tab becomes hidden or page is navigated away
      MetricsClient.logSessionLeave('navigation');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  // Helper function to handle keyboard shortcut vibe selection with animation
  const handleKeyboardVibeSelect = useCallback(
    (vibeType: VibeType) => {
      // Log keyboard vote
      logKeyboardVote(vibeType);

      // Trigger the visual animation first
      vibeButtonsRef.current?.triggerAnimation(vibeType);
      // Then handle the actual vibe selection
      handleVibeSelect(vibeType);
    },
    [handleVibeSelect, logKeyboardVote],
  );

  // P7: Keyboard shortcuts for accelerated input
  const shortcuts = [
    {
      key: '1',
      description: 'Everything is clear',
      callback: () => handleKeyboardVibeSelect('thumbs-up'),
      enabled: !submitting && !submissionCancelled && !cooldowns['thumbs-up'],
    },
    {
      key: '2',
      description: 'I need help',
      callback: () => handleKeyboardVibeSelect('confused'),
      enabled: !submitting && !submissionCancelled && !cooldowns['confused'],
    },
    {
      key: '3',
      description: 'I need a break',
      callback: () => handleKeyboardVibeSelect('sleepy'),
      enabled: !submitting && !submissionCancelled && !cooldowns['sleepy'],
    },
    {
      key: 'Escape',
      description: 'Go back to home',
      callback: handleBack,
      enabled: true,
    },
  ];

  useKeyboardShortcuts({
    shortcuts,
    enabled: true,
  });

  if (loading && !loadingCancelled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white mb-4">Joining class...</p>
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

  if (error || !sessionExists) {
    const isCancelledError = error.includes('cancelled');

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          {isCancelledError ? (
            <>
              <div className="text-6xl mb-4">⏸️</div>
              <h1 className="text-2xl font-bold text-white mb-2">
                Joining Cancelled
              </h1>
              <p className="text-white/80 mb-6">
                You stopped joining the class
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setLoadingCancelled(false);
                    setError('');
                    setLoading(true);
                  }}
                  className="w-full bg-white text-purple-600 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Try Joining Again
                </button>
                <button
                  onClick={handleBack}
                  className="w-full bg-white/10 text-white font-semibold py-3 px-6 rounded-lg border-2 border-white/20 hover:bg-white/20 transition-colors"
                >
                  Go Back
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">😕</div>
              <h1 className="text-2xl font-bold text-white mb-2">
                Class Not Available
              </h1>
              <p className="text-white/80 mb-6">
                This class may have ended or the link might be incorrect.
              </p>

              <div className="space-y-3">
                <button
                  onClick={handleBack}
                  className="w-full bg-white text-purple-600 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Try Another Class
                </button>

                <button
                  onClick={() => router.push('/scan')}
                  className="w-full bg-white/10 text-white font-semibold py-3 px-6 rounded-lg border-2 border-white/20 hover:bg-white/20 transition-colors"
                >
                  Scan QR Code Instead
                </button>
              </div>

              <p className="text-white/60 text-sm mt-4">
                Make sure you have the correct link from your teacher
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="participant-page"
      className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex flex-col"
    >
      {/* P7: Shortcuts helper in upper right of viewport */}
      <div className="fixed top-4 right-4 z-50">
        <ShortcutHelper
          shortcuts={shortcuts.map((s) => ({
            key: s.key,
            description: s.description,
          }))}
          className="text-white/40"
        />
      </div>

      <div className="flex items-center justify-between p-4">
        <button
          onClick={handleBack}
          data-testid="back-to-home-btn"
          className={`text-white hover:text-white/80 transition-colors ${accessibility.focus.default}`}
          title="Back to Home (Esc)"
          aria-label="Go back to home page"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        <div className="text-center" data-testid="session-info">
          <p className="text-white/60 text-xs">Class Session</p>
          <p
            className="text-white text-sm font-medium"
            data-testid="session-id"
          >
            {sessionId.slice(-8)}
          </p>
        </div>

        <div className="w-6"></div>
      </div>

      {submitting && showSubmissionFeedback && (
        <div className="mx-4 mb-4 bg-blue-500/20 border border-blue-500/50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-400 border-t-transparent"></div>
              <span className="text-blue-100 text-sm">
                Sending your response...
              </span>
            </div>
            <button
              onClick={handleCancelSubmission}
              className="text-blue-200 hover:text-blue-100 transition-colors"
              aria-label="Cancel submission"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-white/10 p-4 rounded-full backdrop-blur-sm">
                <Zap className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-1">
              {terminology.concepts.vibeCheck}
            </h1>
            <p className="text-white/60 text-xl">How are you doing?</p>
          </div>

          <VibeButtons
            ref={vibeButtonsRef}
            onVibeSelect={handleVibeSelect}
            disabled={submitting || submissionCancelled}
            cooldowns={cooldowns}
            data-testid="vibe-buttons"
          />

          {error && !error.includes('cancelled') && (
            <div className="mt-4 bg-red-500/20 border border-red-500/50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-100 text-sm font-medium mb-2">
                    Could not send response
                  </p>
                  <p className="text-red-100/80 text-xs mb-3">{error}</p>
                  <button
                    onClick={handleRetry}
                    className="text-red-200 hover:text-red-100 text-xs underline"
                  >
                    Try again by selecting an option above
                  </button>
                </div>
              </div>
            </div>
          )}

          {submissionCancelled && (
            <div className="mt-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4">
              <div className="text-center">
                <p className="text-yellow-100 text-sm">
                  Response cancelled • Select an option to try again
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 text-center">
        <p className="text-white/40 text-xs">
          Press Esc to go back • Your responses are anonymous
        </p>
      </div>

      {/* P10: Constructive Error Display */}
      {ErrorDisplay}
    </div>
  );
}
