'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QrCode, Users, Zap, ArrowRight, Play } from 'lucide-react';
import { generateSessionId } from '@/lib/utils';
import {
  components,
  terminology,
  getIconClasses,
  emphasis,
  accessibility,
  feedback,
} from '@/lib/design-system';
import { useToast } from './ToastContainer';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import ShortcutHelper from './ShortcutHelper';
import HelpSystem, { TooltipHelp } from './HelpSystem';
import OnboardingWizard, { useOnboarding } from './OnboardingWizard';

export default function LandingPage() {
  const router = useRouter();
  const toast = useToast();
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [isJoiningManually, setIsJoiningManually] = useState(false);
  const {
    showOnboarding,
    completeOnboarding,
    resetOnboarding,
    hasSeenOnboarding,
  } = useOnboarding();

  const handleStartSession = async () => {
    if (isCreatingSession) return;

    const sessionId = generateSessionId();
    console.log(`[LandingPage] Creating new session: ${sessionId}`);

    setIsCreatingSession(true);
    const loadingToastId = toast.showLoading(
      'Creating your class...',
      'Setting up your session',
    );

    try {
      const payload = { sessionId };
      console.log(`[LandingPage] Sending session creation payload:`, payload);

      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      console.log(
        `[LandingPage] Session creation response status: ${response.status}`,
      );

      if (response.ok) {
        const data = await response.json();
        console.log(`[LandingPage] Session created successfully:`, data);

        // Remove loading toast and show success
        toast.removeToast(loadingToastId);
        toast.showSuccess(
          'Class created successfully!',
          'Redirecting to your dashboard...',
        );

        // Brief delay to show success before navigation
        setTimeout(() => {
          console.log(
            `[LandingPage] Navigating to host page: /session/${sessionId}/host`,
          );
          router.push(`/session/${sessionId}/host`);
        }, 800);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error(`[LandingPage] Session creation failed:`, errorData);

        toast.removeToast(loadingToastId);
        toast.showError(
          'Failed to create class',
          errorData.error || 'Please try again',
          {
            label: 'Retry',
            onClick: handleStartSession,
          },
        );
      }
    } catch (error) {
      console.error(`[LandingPage] Error creating session:`, error);

      toast.removeToast(loadingToastId);
      toast.showError(
        'Connection error',
        'Check your internet connection and try again',
        {
          label: 'Retry',
          onClick: handleStartSession,
        },
      );
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleScanQR = () => {
    router.push('/scan');
  };

  const handleManualJoin = async () => {
    if (!manualCode.trim() || isJoiningManually) return;

    const code = manualCode.trim().toUpperCase();

    // Validate code format (5 characters, alphanumeric)
    if (!/^[A-Z0-9]{5}$/.test(code)) {
      toast.showError(
        'Invalid class code',
        'Class codes are 5 characters (letters and numbers)',
        {
          label: 'Try again',
          onClick: () => setManualCode(''),
        },
      );
      return;
    }

    setIsJoiningManually(true);
    const loadingToastId = toast.showLoading(
      'Joining class...',
      `Connecting to ${code}`,
    );

    try {
      // Check if session exists before navigating
      const response = await fetch(`/api/sessions?sessionId=${code}`);

      if (response.ok) {
        toast.removeToast(loadingToastId);
        toast.showSuccess('Class found!', 'Redirecting to class...');

        setTimeout(() => {
          router.push(`/session/${code}`);
        }, 500);
      } else {
        toast.removeToast(loadingToastId);
        toast.showError(
          'Class not found',
          `No active class with code "${code}"`,
          {
            label: 'Try again',
            onClick: () => setManualCode(''),
          },
        );
      }
    } catch (error) {
      console.error('[LandingPage] Error joining manual session:', error);
      toast.removeToast(loadingToastId);
      toast.showError(
        'Connection error',
        'Check your internet connection and try again',
        {
          label: 'Retry',
          onClick: handleManualJoin,
        },
      );
    } finally {
      setIsJoiningManually(false);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().slice(0, 5);
    setManualCode(value);
  };

  const handleCodeKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && manualCode.length === 5) {
      handleManualJoin();
    }
  };

  // P7: Keyboard shortcuts for quick access
  const shortcuts = [
    {
      key: 'h',
      description: 'Start hosting a class (teachers)',
      callback: handleStartSession,
    },
    {
      key: 'j',
      description: 'Join a class (students)',
      callback: handleScanQR,
    },
    {
      key: 'c',
      description: 'Focus class code input',
      callback: () => {
        const input = document.querySelector(
          'input[placeholder="Class Code"]',
        ) as HTMLInputElement;
        if (input) input.focus();
      },
    },
  ];

  useKeyboardShortcuts({ shortcuts });

  return (
    <div
      data-testid="landing-page"
      className={`${components.layout.fullscreen} ${components.layout.center} p-4 relative`}
    >
      {/* P7: Shortcuts helper and help system moved to upper right of viewport */}
      <div className="fixed top-4 right-4 z-50 flex space-x-2">
        <HelpSystem context="landing" className="text-white/40" />
          <TooltipHelp
          content="Show the keyboard shortcuts one can use to navigate the app"
          title="Keyboard Shortcuts"
          context="landing"
          position="bottom"
          align="right"
        >
          <ShortcutHelper
            shortcuts={shortcuts.map((s) => ({
              key: s.key,
              description: s.description,
            }))}
            className="text-white/40"
          />
        </TooltipHelp>
        {hasSeenOnboarding && (
          <TooltipHelp
            content="Replay the welcome tour to learn how VibeCheck works."
            title="Welcome Tour"
            context="landing"
            position="bottom"
            align="right"
          >
            <button
              onClick={resetOnboarding}
              className="p-3 bg-white/20 text-white/40 rounded-lg hover:bg-white/30 transition-all duration-200 backdrop-blur-sm border border-white/30"
              aria-label="Show welcome tour"
            >
              <Play className="h-6 w-6" />
            </button>
          </TooltipHelp>
        )}
      </div>

      <div className="max-w-sm w-full space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <div className="bg-white/10 p-3 rounded-full backdrop-blur-sm">
              <Zap className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1
            className={`text-3xl font-bold text-white ${emphasis.hierarchy.primary.text}`}
          >
            {terminology.app.name}
          </h1>
          <p
            className={`text-sm mt-2 ${emphasis.hierarchy.muted.text} text-white/70`}
          >
            {terminology.app.tagline}
          </p>
        </div>

        {/* Centered buttons with equal width */}
        <div className="flex flex-col items-center space-y-3 w-full">
          <TooltipHelp
            content="Create a new class session and get a QR code for students to join"
            title="For Instructors"
            context="landing"
          >
            <button
              onClick={handleStartSession}
              disabled={isCreatingSession}
              data-testid="start-session-btn"
              data-action="start-session"
              className={`
                w-60 h-12 flex items-center justify-center space-x-3
                ${components.button.primary}
                ${accessibility.focus.default}
                ${isCreatingSession ? feedback.button.loading : 'hover:scale-105'}
                transition-all duration-200
              `}
              aria-label="Start a new class session as instructor"
            >
              {isCreatingSession ? (
                <>
                  <div className={feedback.loadingStates.spinner.small}></div>
                  <span className="font-semibold">Creating Class...</span>
                </>
              ) : (
                <>
                  <Users className={getIconClasses('medium')} />
                  <span className="font-semibold">
                    {terminology.actions.start}
                  </span>
                </>
              )}
            </button>
          </TooltipHelp>

          <div className="flex items-center space-x-2 w-60">
            <div className="flex-1 h-px bg-white/20"></div>
            <span className="text-white/40 text-xs">OR</span>
            <div className="flex-1 h-px bg-white/20"></div>
          </div>

          {/* Join options section */}
          <div className="w-full space-y-3 flex flex-col items-center">
            <TooltipHelp
              content="Scan your instructor's QR code to join an active class session"
              title="For Students - QR Scan"
              context="landing"
            >
              <button
                onClick={handleScanQR}
                data-testid="scan-qr-btn"
                data-action="join-class"
                className={`
                  w-60 h-12 flex items-center justify-center space-x-3
                  ${components.button.secondary}
                  ${accessibility.focus.default}
                  hover:scale-105 transition-all duration-200
                `}
                aria-label="Join an existing class session by scanning QR code"
              >
                <QrCode className={getIconClasses('medium')} />
                <span className="font-medium">Scan QR Code</span>
              </button>
            </TooltipHelp>

            <div className="flex items-center space-x-2 w-60">
              <div className="flex-1 h-px bg-white/20"></div>
              <span className="text-white/40 text-xs">OR</span>
              <div className="flex-1 h-px bg-white/20"></div>
            </div>

            <TooltipHelp
              content="Enter the 5-character class code provided by your instructor"
              title="Manual Entry"
              context="landing"
            >
              <div className="relative w-60">
                <input
                  type="text"
                  value={manualCode}
                  onChange={handleCodeChange}
                  onKeyPress={handleCodeKeyPress}
                  placeholder="Enter Code"
                  maxLength={5}
                  data-testid="manual-code-input"
                  className={`
                    w-full h-12 px-3 pr-12 rounded-lg border-2
                    bg-white/10 backdrop-blur-sm text-white placeholder-white/50
                    border-white/20 focus:border-white/40 focus:bg-white/15
                    ${accessibility.focus.default}
                    font-mono text-center text-m tracking-wider uppercase
                    transition-all duration-200
                  `}
                  aria-label="Enter 5-character class code"
                />
                <button
                  onClick={handleManualJoin}
                  disabled={manualCode.length !== 5 || isJoiningManually}
                  data-testid="manual-join-btn"
                  className={`
                    absolute right-2 top-1/2 transform -translate-y-1/2
                    w-8 h-8 rounded-md flex items-center justify-center
                    ${
                      manualCode.length === 5 && !isJoiningManually
                        ? 'bg-white text-purple-600 hover:bg-white/90'
                        : 'bg-white/10 text-white/40 cursor-not-allowed'
                    }
                    ${accessibility.focus.default}
                    transition-all duration-200
                  `}
                  aria-label="Join class with entered code"
                >
                  {isJoiningManually ? (
                    <div className="animate-spin rounded-full h-3 w-3 border-2 border-purple-600 border-t-transparent"></div>
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
            </TooltipHelp>
          </div>
        </div>

        <div
          className={`text-center mt-6 p-4 rounded-lg ${emphasis.hierarchy.muted.background} bg-white/5 max-w-xs mx-auto w-65`}
        >
          <p
            className={`text-xs ${emphasis.hierarchy.muted.text} text-white/60`}
          >
            <strong className="text-white/80">Teachers:</strong> Start a session
            to get a class code
            <br />
            <strong className="text-white/80">Students:</strong> Scan QR code or
            enter the 5-character code
          </p>
        </div>

        {/* P11: Onboarding wizard for new users */}
        {showOnboarding && (
          <OnboardingWizard
            userType="instructor" // Default to instructor, can be made dynamic
            context="first-time"
            onComplete={completeOnboarding}
            onSkip={completeOnboarding}
          />
        )}
      </div>
    </div>
  );
}
