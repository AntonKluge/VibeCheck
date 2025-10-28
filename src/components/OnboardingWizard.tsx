'use client';

import React, { useState, useEffect, useCallback } from 'react';

// CSS styles for HTML content rendering
const htmlContentStyles = `
  .onboarding-content h1 { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.75rem; color: #111827; }
  .onboarding-content h2 { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem; color: #111827; }
  .onboarding-content h3 { font-size: 1.125rem; font-weight: 600; margin-bottom: 0.5rem; color: #111827; }
  .onboarding-content h4 { font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; color: #111827; }
  .onboarding-content p { margin-bottom: 0.75rem; color: #1f2937; line-height: 1.5; }
  .onboarding-content ul { margin-bottom: 0.75rem; }
  .onboarding-content li { margin-bottom: 0.25rem; }
  .onboarding-content strong { font-weight: 600; }
  .onboarding-content .space-y-4 > * + * { margin-top: 1rem; }
  .onboarding-content .space-y-3 > * + * { margin-top: 0.75rem; }
  .onboarding-content .space-y-2 > * + * { margin-top: 0.5rem; }
  .onboarding-content .space-y-1 > * + * { margin-top: 0.25rem; }
`;

interface WizardStep {
  id: string;
  title: string;
  description: string;
  content: string;
  targetElement?: string; // CSS selector for highlighting
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: {
    type: 'click' | 'hover' | 'scan' | 'wait';
    element?: string;
    description: string;
  };
  tip?: string;
  skipable?: boolean;
}

interface OnboardingWizardProps {
  userType?: 'instructor' | 'student'; // Make optional since users will choose
  context?: 'first-time' | 'feature-intro' | 'help-request';
  onComplete?: () => void;
  onSkip?: () => void;
  className?: string;
}

// Common welcome step for all users
const welcomeStep: WizardStep = {
  id: 'welcome',
  title: 'Welcome to VibeCheck!',
  description: '',
  content: `
    <div class="space-y-4">
      <div class="text-center">
        <h1 class="text-2xl font-bold text-gray-900 mb-3">Welcome to VibeCheck! 🎉</h1>
        <p class="text-gray-600">VibeCheck creates better learning environments through real-time feedback between instructors and students.</p>
      </div>
      
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 class="font-semibold text-blue-900 mb-2">How it works:</h3>
        <ul class="text-sm text-blue-800 space-y-1">
          <li><strong>Instructors:</strong> Create sessions and get real-time feedback</li>
          <li><strong>Students:</strong> Share how you're feeling anonymously</li>
          <li><strong>Everyone:</strong> Enjoy more engaging, responsive classes</li>
        </ul>
      </div>
      
      <div class="text-center">
        <p class="text-sm text-gray-500">This quick tour takes about 2 minutes and is customized for your role.</p>
      </div>
    </div>
  `,
  position: 'center',
  skipable: true,
};

// User selection step
const userSelectionStep: WizardStep = {
  id: 'user-selection',
  title: 'Choose Your Role',
  description: 'Get a customized experience',
  content: `
    <div class="space-y-4">
      <div class="text-center mb-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-2">What's your role?</h2>
        <p class="text-gray-600">We'll customize the tour based on how you'll use VibeCheck.</p>
      </div>
    </div>
  `,
  position: 'center',
};

// Instructor-specific steps
const instructorSteps: WizardStep[] = [
  {
    id: 'instructor-intro',
    title: 'For Instructors',
    description: 'Learn to engage your students',
    content: `
      <div class="space-y-4">
        <div class="text-center">
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Perfect! Let's get you started 🎓</h2>
          <p class="text-gray-600">As an instructor, you'll learn how to create engaging check-ins and interpret student feedback.</p>
        </div>
        
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 class="font-semibold text-green-900 mb-2">You'll learn to:</h3>
          <ul class="text-sm text-green-800 space-y-1">
            <li>• Start class check-in sessions</li>
            <li>• Share QR codes with students</li>
            <li>• Interpret real-time feedback</li>
            <li>• Adjust your teaching based on responses</li>
          </ul>
        </div>
      </div>
    `,
    position: 'center',
  },
  {
    id: 'start-session',
    title: 'Starting Your First Class',
    description: 'Create a new check-in session',
    content: `
      <div class="space-y-4">
        <h3 class="text-lg font-semibold text-gray-900">Step 1: Start a Class Check-in</h3>
        
        <p class="text-gray-700">Click the <strong>"Start Class Check-in"</strong> button to create a new session for your students.</p>
        
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 class="font-semibold text-blue-900 mb-2">This will:</h4>
          <ul class="text-sm text-blue-800 space-y-1">
            <li>• Generate a unique QR code for students</li>
            <li>• Create a live dashboard for responses</li>
            <li>• Allow students to join anonymously</li>
          </ul>
        </div>
      </div>
    `,
    targetElement: '[data-action="start-session"]',
    position: 'bottom',
    action: {
      type: 'click',
      element: '[data-action="start-session"]',
      description: 'Click the "Start Class Check-in" button',
    },
    tip: 'Each session is unique and automatically expires after 4 hours',
  },
  {
    id: 'understanding-responses',
    title: 'Understanding Student Feedback',
    description: 'Read your class responses',
    content: `
      <div class="space-y-4">
        <h3 class="text-lg font-semibold text-gray-900">Step 2: Monitor Student Responses</h3>
        
        <p class="text-gray-700">Watch as responses appear in real-time on your dashboard.</p>
        
        <div class="space-y-3">
          <div class="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
            <span class="text-2xl">👍</span>
            <div>
              <p class="font-semibold text-green-900">Everything is clear</p>
              <p class="text-sm text-green-700">Students understand and are ready to continue</p>
            </div>
          </div>
          
          <div class="flex items-start space-x-3 p-3 bg-amber-50 rounded-lg">
            <span class="text-2xl">🤔</span>
            <div>
              <p class="font-semibold text-amber-900">I need help</p>
              <p class="text-sm text-amber-700">Students are confused or need clarification</p>
            </div>
          </div>
          
          <div class="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
            <span class="text-2xl">😴</span>
            <div>
              <p class="font-semibold text-blue-900">I need a break</p>
              <p class="text-sm text-blue-700">Students are tired or need a mental break</p>
            </div>
          </div>
        </div>
      </div>
    `,
    position: 'center',
    tip: 'All responses are anonymous - you see patterns, not individual students',
  },
  {
    id: 'instructor-completion',
    title: "You're Ready to Transform Your Classroom!",
    description: 'Start engaging with your students',
    content: `
      <div class="space-y-4">
        <div class="text-center">
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Congratulations! 🎉</h2>
          <p class="text-gray-600">You now have everything you need to create more engaging classes.</p>
        </div>
        
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 class="font-semibold text-green-900 mb-2">You can now:</h3>
          <ul class="text-sm text-green-800 space-y-1">
            <li>✅ Start class check-ins</li>
            <li>✅ Share QR codes with students</li>
            <li>✅ Interpret student feedback</li>
            <li>✅ Adjust your teaching based on responses</li>
          </ul>
        </div>
        
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 class="font-semibold text-blue-900 mb-2">Pro tips:</h3>
          <ul class="text-sm text-blue-800 space-y-1">
            <li>• Use check-ins at key moments during lessons</li>
            <li>• Watch for patterns rather than individual responses</li>
            <li>• Address concerns immediately when you see them</li>
          </ul>
        </div>
      </div>
    `,
    position: 'center',
  },
];

// Student-specific steps
const studentSteps: WizardStep[] = [
  {
    id: 'student-intro',
    title: 'For Students',
    description: 'Learn to share your feedback',
    content: `
      <div class="space-y-4">
        <div class="text-center">
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Perfect! Let's get you started 📚</h2>
          <p class="text-gray-600">As a student, you'll learn how to join check-ins and share your feedback anonymously.</p>
        </div>
        
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 class="font-semibold text-purple-900 mb-2">You'll learn to:</h3>
          <ul class="text-sm text-purple-800 space-y-1">
            <li>• Join class check-ins by scanning QR codes</li>
            <li>• Choose appropriate responses</li>
            <li>• Provide anonymous feedback</li>
            <li>• Help improve your learning experience</li>
          </ul>
        </div>
        
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <p class="text-sm text-green-800"><strong>Privacy first:</strong> All your responses are completely anonymous. Your instructor sees overall patterns, not individual responses.</p>
        </div>
      </div>
    `,
    position: 'center',
  },
  {
    id: 'join-class',
    title: 'Joining a Class',
    description: "Scan your instructor's QR code",
    content: `
      <div class="space-y-4">
        <h3 class="text-lg font-semibold text-gray-900">Step 1: Join Your Class</h3>
        
        <p class="text-gray-700">When your instructor starts a check-in, they'll display a QR code.</p>
        
        <p class="text-gray-700">Click <strong>"Scan QR Code"</strong> to participate.</p>
        
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 class="font-semibold text-blue-900 mb-2">Requirements:</h4>
          <ul class="text-sm text-blue-800 space-y-1">
            <li>• Internet connection</li>
            <li>• Any modern browser</li>
            <li>• <strong>Optional:</strong> Camera access to scan QR codes</li>
          </ul>
        </div>
      </div>
    `,
    targetElement: '[data-action="join-class"]',
    position: 'bottom',
    action: {
      type: 'click',
      element: '[data-action="join-class"]',
      description: 'Click "Scan QR Code" to start scanning',
    },
    tip: 'Allow camera permissions when prompted to scan the QR code or you can also manually enter the code!',
  },
  {
    id: 'sharing-feedback',
    title: 'Sharing Your Feedback',
    description: 'Let your instructor know how you feel',
    content: `
      <div class="space-y-4">
        <h3 class="text-lg font-semibold text-gray-900">Step 2: Choose Your Response</h3>
        
        <p class="text-gray-700">Select the option that best describes how you're feeling:</p>
        
        <div class="space-y-3">
          <div class="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
            <span class="text-2xl">👍</span>
            <div>
              <p class="font-semibold text-green-900">Everything is clear</p>
              <p class="text-sm text-green-700">You understand the material and are ready to continue</p>
            </div>
          </div>
          
          <div class="flex items-start space-x-3 p-3 bg-amber-50 rounded-lg">
            <span class="text-2xl">🤔</span>
            <div>
              <p class="font-semibold text-amber-900">I need help</p>
              <p class="text-sm text-amber-700">You're confused and need clarification or examples</p>
            </div>
          </div>
          
          <div class="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
            <span class="text-2xl">😴</span>
            <div>
              <p class="font-semibold text-blue-900">I need a break</p>
              <p class="text-sm text-blue-700">You're feeling tired or overwhelmed</p>
            </div>
          </div>
        </div>
      </div>
    `,
    targetElement: '[data-element="vibe-buttons"]',
    position: 'top',
    tip: 'Be honest! Your feedback helps your instructor teach better',
  },
  {
    id: 'student-completion',
    title: "You're All Set!",
    description: 'Help improve your learning experience',
    content: `
      <div class="space-y-4">
        <div class="text-center">
          <h2 class="text-xl font-semibold text-gray-900 mb-3">You're ready to participate! 🎉</h2>
          <p class="text-gray-600">You now know how to join check-ins and provide valuable feedback.</p>
        </div>
        
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 class="font-semibold text-purple-900 mb-2">You can now:</h3>
          <ul class="text-sm text-purple-800 space-y-1">
            <li>✅ Join class check-ins by scanning QR codes</li>
            <li>✅ Choose appropriate responses based on how you feel</li>
            <li>✅ Provide anonymous feedback to help your instructor</li>
          </ul>
        </div>
        
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 class="font-semibold text-green-900 mb-2">Remember:</h3>
          <ul class="text-sm text-green-800 space-y-1">
            <li>• Your responses are completely anonymous</li>
            <li>• Honest feedback helps your instructor teach better</li>
            <li>• You can participate in any check-in during class</li>
          </ul>
        </div>
      </div>
    `,
    position: 'center',
  },
];

export default function OnboardingWizard({
  userType: initialUserType,
  onComplete,
  onSkip,
}: OnboardingWizardProps) {
  // State management
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedUserType, setSelectedUserType] = useState<
    'instructor' | 'student' | null
  >(initialUserType || null);
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Get current steps based on user type selection
  const getCurrentSteps = () => {
    if (!selectedUserType) {
      return [welcomeStep, userSelectionStep];
    }

    const roleSteps =
      selectedUserType === 'instructor' ? instructorSteps : studentSteps;
    return [welcomeStep, userSelectionStep, ...roleSteps];
  };

  const steps = getCurrentSteps();
  const totalSteps = steps.length;
  const step = steps[currentStep];

  // Handler functions
  const handleComplete = useCallback(() => {
    setIsVisible(false);
    onComplete?.();
  }, [onComplete]);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    onSkip?.();
  }, [onSkip]);

  const handleNext = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  }, [currentStep, totalSteps, handleComplete]);

  const handlePrevious = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleSkip = useCallback(() => {
    setIsVisible(false);
    onSkip?.();
  }, [onSkip]);

  const handleUserTypeSelection = useCallback(
    (userType: 'instructor' | 'student') => {
      setSelectedUserType(userType);
      handleNext();
    },
    [handleNext],
  );

  // ESC key handler and mobile detection (must be at top level)
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscKey);
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [handleClose]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Inject styles into document if not already present
  useEffect(() => {
    const styleId = 'onboarding-wizard-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = htmlContentStyles;
      document.head.appendChild(style);
    }
  }, []);

  // Don't render on mobile devices
  if (!isVisible || isMobile) {
    return null;
  }

  // Render user selection buttons for the user selection step
  const renderUserSelectionButtons = () => {
    if (step.id !== 'user-selection') return null;

    return (
      <div className="flex gap-4 mt-6">
        <button
          onClick={() => handleUserTypeSelection('instructor')}
          className="flex-1 bg-green-50 hover:bg-green-100 border-2 border-green-200 hover:border-green-300 text-green-900 px-6 py-4 rounded-lg transition-all duration-200 font-medium"
        >
          <div className="text-center">
            <div className="text-2xl mb-2">🎓</div>
            <div className="font-semibold">I&apos;m an Instructor</div>
            <div className="text-sm opacity-75">Teach and get feedback</div>
          </div>
        </button>
        <button
          onClick={() => handleUserTypeSelection('student')}
          className="flex-1 bg-purple-50 hover:bg-purple-100 border-2 border-purple-200 hover:border-purple-300 text-purple-900 px-6 py-4 rounded-lg transition-all duration-200 font-medium"
        >
          <div className="text-center">
            <div className="text-2xl mb-2">📚</div>
            <div className="font-semibold">I&apos;m a Student</div>
            <div className="text-sm opacity-75">Share feedback</div>
          </div>
        </button>
      </div>
    );
  };

  // Render step navigation
  const renderStepNavigation = () => {
    // Don't show navigation for user selection step (it has its own buttons)
    if (step.id === 'user-selection') return null;

    const isFirstStep = currentStep === 0;
    const isLastStep = currentStep === totalSteps - 1;

    return (
      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          {/* Step indicators */}
          <div className="flex gap-1">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index <= currentStep ? 'bg-blue-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-2">
            {currentStep + 1} of {totalSteps}
          </span>
        </div>

        <div className="flex gap-2">
          {!isFirstStep && (
            <button
              onClick={handlePrevious}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 hover:border-gray-400 rounded-lg transition-colors text-sm"
            >
              Previous
            </button>
          )}

          {step.skipable && (
            <button
              onClick={handleSkip}
              className="px-4 py-2 text-gray-500 hover:text-gray-700 transition-colors text-sm"
            >
              Skip Tour
            </button>
          )}

          <button
            onClick={isLastStep ? handleComplete : handleNext}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            {isLastStep ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    );
  };

  // Function to render HTML content
  const renderContent = (htmlContent: string) => {
    return (
      <div
        className="onboarding-content"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40">
        {/* Overlay */}
        <div className="fixed inset-0 bg-black/50 z-40" onClick={handleClose} />

        {/* Tooltip/Modal */}
        <div
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl border max-w-sm sm:max-w-md w-full mx-2 sm:mx-4 flex flex-col overflow-hidden z-50"
          style={{ maxHeight: '90vh' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with close button */}
          <div className="flex items-center justify-between p-3 sm:p-4 border-b bg-gray-50 flex-shrink-0">
            <div className="flex items-center space-x-2">
              <span className="text-xs sm:text-sm text-gray-500">
                {currentStep + 1} of {totalSteps}
              </span>

              <span className="text-xs sm:text-sm font-medium text-gray-900">
                {step.title}
              </span>
            </div>

            <button
              onClick={handleClose}
              className="p-1 hover:bg-gray-200 rounded transition-colors"
              title="Close (Esc)"
              aria-label="Close onboarding"
            >
              <svg
                className="w-4 h-4 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Content Area - Scrollable */}
          <div className="overflow-y-auto flex-1 min-h-0">
            <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
              {/* Step Description */}
              {step.description && (
                <p className="text-xs sm:text-sm text-gray-600">
                  {step.description}
                </p>
              )}

              {/* Main Content */}
              <div className="text-xs sm:text-sm">
                {renderContent(step.content)}
              </div>

              {/* User Selection Buttons */}
              {renderUserSelectionButtons()}

              {/* Tip */}
              {step.tip && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 sm:p-3">
                  <div className="flex items-start space-x-2">
                    <svg
                      className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-xs text-blue-700">{step.tip}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer with Navigation */}
          <div className="flex-shrink-0 p-3 sm:p-4 bg-gray-50">
            {renderStepNavigation()}
          </div>
        </div>
      </div>

      {/* CSS for highlighting */}
      <style jsx global>{`
        .onboarding-highlight {
          position: relative;
          z-index: 41;
          border-radius: 8px;
          box-shadow:
            0 0 0 4px rgba(59, 130, 246, 0.5),
            0 0 20px rgba(59, 130, 246, 0.3);
          animation: onboarding-pulse 2s infinite;
        }

        @keyframes onboarding-pulse {
          0%,
          100% {
            box-shadow:
              0 0 0 4px rgba(59, 130, 246, 0.5),
              0 0 20px rgba(59, 130, 246, 0.3);
          }
          50% {
            box-shadow:
              0 0 0 8px rgba(59, 130, 246, 0.3),
              0 0 30px rgba(59, 130, 246, 0.2);
          }
        }
      `}</style>
    </>
  );
}

// Hook for managing onboarding state
export function useOnboarding() {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // Check if user has seen onboarding
    const seen = localStorage.getItem('vibecheck-onboarding-seen');
    if (!seen) {
      setShowOnboarding(true);
    } else {
      setHasSeenOnboarding(true);
    }
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem('vibecheck-onboarding-seen', 'true');
    setHasSeenOnboarding(true);
    setShowOnboarding(false);
  };

  const resetOnboarding = () => {
    localStorage.removeItem('vibecheck-onboarding-seen');
    setHasSeenOnboarding(false);
    setShowOnboarding(true);
  };

  return {
    hasSeenOnboarding,
    showOnboarding,
    completeOnboarding,
    resetOnboarding,
    setShowOnboarding,
  };
}
