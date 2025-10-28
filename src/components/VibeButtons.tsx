'use client';

import {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  useCallback,
} from 'react';
import { VibeType } from '@/types';
import {
  getVibeData,
  emphasis,
  visualHierarchy,
  accessibility,
  feedback,
} from '@/lib/design-system';
import { MetricsClient } from '@/lib/metrics-client';

interface VibeButtonsProps {
  onVibeSelect: (vibeType: VibeType) => void;
  disabled?: boolean;
  isSubmitting?: boolean;
  submissionError?: string | null;
  onRetry?: () => void;
  cooldowns?: Record<
    VibeType,
    { endTime: number; timeRemaining: number } | null
  >;
  externalTrigger?: { vibeType: VibeType; timestamp: number } | null;
}

export interface VibeButtonsRef {
  triggerAnimation: (vibeType: VibeType) => void;
}

const VibeButtons = forwardRef<VibeButtonsRef, VibeButtonsProps>(
  (
    {
      onVibeSelect,
      disabled = false,
      isSubmitting = false,
      submissionError = null,
      onRetry,
      cooldowns = { 'thumbs-up': null, confused: null, sleepy: null },
      externalTrigger = null,
    },
    ref,
  ) => {
    const [lastPressed, setLastPressed] = useState<VibeType | null>(null);
    const [pressedAnimation, setPressedAnimation] = useState<VibeType | null>(
      null,
    );
    const [showDelayedFeedback, setShowDelayedFeedback] = useState(false);
    const delayTimerRef = useRef<NodeJS.Timeout | null>(null);

    const vibes = [
      {
        type: 'thumbs-up' as VibeType,
        emoji: getVibeData('thumbs-up').emoji,
        label: getVibeData('thumbs-up').label,
        color: 'bg-green-500',
        hoverColor: 'hover:bg-green-600',
        emphasis: 'secondary',
      },
      {
        type: 'confused' as VibeType,
        emoji: getVibeData('confused').emoji,
        label: getVibeData('confused').label,
        color: 'bg-amber-500',
        hoverColor: 'hover:bg-amber-600',
        emphasis: 'secondary',
      },
      {
        type: 'sleepy' as VibeType,
        emoji: getVibeData('sleepy').emoji,
        label: getVibeData('sleepy').label,
        color: 'bg-blue-500',
        hoverColor: 'hover:bg-blue-600',
        emphasis: 'secondary',
      },
    ];

    // Function to trigger the animation sequence (used by both clicks and external triggers)
    const triggerVibeAnimation = useCallback(
      (vibeType: VibeType) => {
        if (disabled || isSubmitting || cooldowns[vibeType]) return;

        setLastPressed(vibeType);
        setPressedAnimation(vibeType);
        setShowDelayedFeedback(false); // Reset immediately

        // Set timer to check submission status after 0.5 seconds
        delayTimerRef.current = setTimeout(() => {
          // Check if still submitting after 0.5 seconds
          if (isSubmitting) {
            setShowDelayedFeedback(true);
          }
        }, 500);

        // Reset animation after a short delay
        setTimeout(() => {
          setPressedAnimation(null);
        }, 300);
      },
      [disabled, isSubmitting, cooldowns],
    );

    // Expose triggerAnimation method via ref
    useImperativeHandle(ref, () => ({
      triggerAnimation: triggerVibeAnimation,
    }));

    // Watch for external triggers (like keyboard shortcuts)
    useEffect(() => {
      if (externalTrigger) {
        triggerVibeAnimation(externalTrigger.vibeType);
      }
    }, [externalTrigger, triggerVibeAnimation]);

    // Clear timer and reset feedback when submission ends
    useEffect(() => {
      if (!isSubmitting) {
        if (delayTimerRef.current) {
          clearTimeout(delayTimerRef.current);
          delayTimerRef.current = null;
        }
        setShowDelayedFeedback(false);
      }
    }, [isSubmitting]);

    const handleVibePress = (vibeType: VibeType) => {
      triggerVibeAnimation(vibeType);
      // Log button click vote
      MetricsClient.logVote(vibeType, 'button');
      onVibeSelect(vibeType);
    };

    const handleKeyDown = (
      event: React.KeyboardEvent<HTMLButtonElement>,
      vibeType: VibeType,
    ) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        // Log tab navigation vote (user navigated via tab and activated with Enter/Space)
        MetricsClient.logVote(vibeType, 'tab');
        triggerVibeAnimation(vibeType);
        onVibeSelect(vibeType);
      }
    };

    const getButtonClasses = (vibe: (typeof vibes)[0]) => {
      const baseClasses = `
      w-full ${vibe.color} ${vibe.hoverColor} 
      text-white font-semibold py-5 px-6 rounded-xl shadow-lg 
      transition-all duration-200 
      flex items-center justify-center space-x-4
      ${accessibility.focus.default}
    `;

      // Check if this vibe type is on cooldown
      const isOnCooldown = cooldowns[vibe.type];

      if (
        disabled ||
        (isSubmitting && lastPressed !== vibe.type) ||
        isOnCooldown
      ) {
        return `${baseClasses} ${emphasis.hierarchy.muted.button} opacity-50 cursor-not-allowed bg-gray-400 hover:bg-gray-400`;
      }

      if (isSubmitting && lastPressed === vibe.type) {
        return `${baseClasses} ${feedback.button.loading} ring-4 ring-white/30`;
      }

      if (pressedAnimation === vibe.type) {
        return `${baseClasses} scale-95 shadow-inner`;
      }

      if (lastPressed === vibe.type && !isSubmitting) {
        return `${baseClasses} ring-4 ring-white/30 scale-105`;
      }

      const hierarchyEmphasis = visualHierarchy.shouldEmphasize({
        isImportant: vibe.emphasis === 'primary',
        isActionable: true,
      });

      if (hierarchyEmphasis && vibe.emphasis === 'primary') {
        return `${baseClasses} hover:scale-105 ${emphasis.animation.subtle.scale}`;
      }

      return `${baseClasses} hover:scale-105 active:scale-95`;
    };

    return (
      <div
        className="w-full max-w-sm mx-auto"
        data-testid="vibe-buttons-container"
      >
        <div className="text-center mb-6">
          <p
            className={`text-sm ${emphasis.hierarchy.muted.text} text-white/70`}
          >
            Tap one to share with your teacher
          </p>
        </div>

        <div className="space-y-3">
          {vibes.map((vibe) => (
            <button
              key={vibe.type}
              onClick={() => handleVibePress(vibe.type)}
              onKeyDown={(e) => handleKeyDown(e, vibe.type)}
              disabled={disabled || !!cooldowns[vibe.type]}
              data-testid={`vibe-button-${vibe.type}`}
              className={getButtonClasses(vibe)}
              aria-label={
                cooldowns[vibe.type]
                  ? `${vibe.label} - Wait ${Math.floor(cooldowns[vibe.type]!.timeRemaining / 60)}:${String(cooldowns[vibe.type]!.timeRemaining % 60).padStart(2, '0')}`
                  : `Select ${vibe.label} feeling`
              }
              aria-pressed={lastPressed === vibe.type}
              aria-disabled={disabled || !!cooldowns[vibe.type]}
            >
              <span className="text-3xl" role="img" aria-label={vibe.label}>
                {vibe.emoji}
              </span>
              <span className="text-lg font-bold">{vibe.label}</span>

              {cooldowns[vibe.type] ? (
                <div className="ml-auto flex items-center space-x-2 animate-in fade-in slide-in-from-right-2 duration-500">
                  <div className="w-6 h-6 rounded-full border-2 border-white/60 border-t-white animate-spin"></div>
                  <span className="text-sm text-white/80 font-medium">
                    {Math.floor(cooldowns[vibe.type]!.timeRemaining / 60)}:
                    {String(cooldowns[vibe.type]!.timeRemaining % 60).padStart(
                      2,
                      '0',
                    )}
                  </span>
                </div>
              ) : lastPressed === vibe.type ? (
                <div className="ml-auto flex items-center space-x-2">
                  {isSubmitting ? (
                    <>
                      <div
                        className={feedback.loadingStates.spinner.small}
                      ></div>
                      <span className="text-sm text-white font-medium">
                        Sending...
                      </span>
                    </>
                  ) : (
                    <>
                      <div
                        className={`w-2 h-2 bg-white rounded-full ${emphasis.states.success.icon} animate-pulse`}
                      ></div>
                      <span
                        className={`text-sm ${emphasis.states.success.text} text-white font-medium`}
                      >
                        Sent
                      </span>
                    </>
                  )}
                </div>
              ) : null}
            </button>
          ))}
        </div>

        {/* Processing feedback */}
        {isSubmitting && showDelayedFeedback && (
          <div className="mt-4 text-center p-4 sm:p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex items-center justify-center space-x-3 sm:space-x-2 text-blue-700">
              <div className={feedback.loadingStates.spinner.small}></div>
              <span className="text-base sm:text-sm font-medium">
                Sending your response...
              </span>
            </div>
          </div>
        )}

        {/* Error feedback */}
        {submissionError && (
          <div className="mt-4 p-4 sm:p-3 rounded-lg bg-red-50 border border-red-200">
            <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
              <div className="flex-1">
                <p className="text-base sm:text-sm font-medium text-red-800">
                  Could not send response
                </p>
                <p className="text-sm sm:text-xs text-red-600 mt-1">
                  {submissionError}
                </p>
              </div>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="text-base sm:text-sm text-red-700 underline hover:text-red-900 font-medium self-start sm:self-auto"
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  },
);

VibeButtons.displayName = 'VibeButtons';

export default VibeButtons;
