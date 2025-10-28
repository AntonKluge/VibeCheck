/**
 * VibeCheck Design System
 *
 * This module ensures consistent implementation of P3 design principles:
 * - Same operating procedures for same tasks
 * - Consistent metaphors, commands, and color coding
 * - Consistent styles for font, layout, etc.
 */

// =============================================================================
// COLOR SYSTEM - Consistent color palette across the application
// =============================================================================

export const colors = {
  // Primary brand colors
  primary: {
    50: '#f3f4ff',
    100: '#e8eaff',
    200: '#d6d9ff',
    300: '#b8bdff',
    400: '#9396ff',
    500: '#7c3aed', // Main purple
    600: '#6d28d9',
    700: '#5b21b6',
    800: '#4c1d95',
    900: '#3e1065',
  },

  // Semantic colors for vibes
  vibe: {
    positive: '#10b981', // Green for thumbs-up
    confused: '#f59e0b', // Amber for confused
    tired: '#3b82f6', // Blue for sleepy
  },

  // UI colors
  background: {
    primary: 'from-purple-600 via-blue-600 to-indigo-700',
    light: '#ffffff',
    overlay: 'bg-black/50',
    glass: 'bg-white/10 backdrop-blur-sm border border-white/20',
  },

  // Text colors
  text: {
    primary: '#171717',
    secondary: '#6b7280',
    light: '#ffffff',
    muted: 'text-white/80',
  },

  // Status colors
  status: {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
  },
} as const;

// =============================================================================
// TYPOGRAPHY SYSTEM - Consistent font hierarchy
// =============================================================================

export const typography = {
  // Font families (using Geist fonts from layout)
  fonts: {
    sans: 'var(--font-geist-sans)',
    mono: 'var(--font-geist-mono)',
  },

  // Text sizes and weights
  heading: {
    h1: 'text-3xl font-bold',
    h2: 'text-2xl font-bold',
    h3: 'text-xl font-semibold',
    h4: 'text-lg font-semibold',
  },

  body: {
    large: 'text-lg font-medium',
    regular: 'text-base',
    small: 'text-sm',
    tiny: 'text-xs',
  },

  // Consistent color applications
  colors: {
    primary: 'text-gray-800',
    secondary: 'text-gray-600',
    muted: 'text-gray-500',
    light: 'text-white',
    lightMuted: 'text-white/80',
  },
} as const;

// =============================================================================
// COMPONENT STYLES - Reusable component patterns
// =============================================================================

export const components = {
  // Button variants - ensures consistent button styling
  button: {
    // Primary action buttons
    primary:
      'bg-white text-purple-600 font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-gray-50 transition-colors duration-200',

    // Secondary action buttons
    secondary:
      'bg-white/10 text-white font-semibold py-3 px-6 rounded-lg border-2 border-white/20 hover:bg-white/20 transition-colors duration-200',

    // Small buttons (for actions in cards/modals)
    small:
      'bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition-colors',

    // Icon-only buttons
    icon: 'text-white hover:text-white/80 transition-colors p-2',
    iconSecondary:
      'bg-white/10 text-white p-2 rounded-lg hover:bg-white/20 transition-colors',

    // Destructive actions
    danger:
      'bg-red-500 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-red-600 transition-colors duration-200',

    // Disabled state
    disabled: 'opacity-50 cursor-not-allowed',
  },

  // Card patterns
  card: {
    primary: 'bg-white rounded-lg shadow-xl p-6',
    glass:
      'bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/20',
    overlay: 'bg-white/10 rounded-lg p-6',
  },

  // Input patterns
  input: {
    primary:
      'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500',
  },

  // Layout patterns
  layout: {
    container: 'container mx-auto px-4 py-6',
    fullscreen:
      'min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700',
    center: 'flex items-center justify-center',
    spacingY: 'space-y-3',
  },
} as const;

// =============================================================================
// ICON SYSTEM - Consistent icon sizing
// =============================================================================

export const icons = {
  sizes: {
    small: 'h-4 w-4',
    medium: 'h-5 w-5',
    large: 'h-6 w-6',
    xl: 'h-8 w-8',
    xxl: 'h-12 w-12',
  },
} as const;

// =============================================================================
// ANIMATION SYSTEM - Consistent animations and transitions
// =============================================================================

export const animations = {
  transition: {
    default: 'transition-colors duration-200',
    fast: 'transition-all duration-150',
    slow: 'transition-all duration-300',
  },

  loading: {
    spinner: 'animate-spin rounded-full border-b-2 border-white',
    pulse: 'animate-pulse',
  },

  interactive: {
    hover: 'hover:scale-105',
    press: 'active:scale-95',
    float: 'animate-float',
  },
} as const;

// =============================================================================
// FEEDBACK SYSTEM - P6: Meaningful Feedback Implementation
// =============================================================================

export const feedback = {
  // Timing thresholds based on P6 principles
  timing: {
    instant: 150, // Under 0.15s - undelayed feedback
    fast: 1000, // Under 1s - delayed but acceptable
    moderate: 10000, // Under 10s - progress indicator needed
    slow: 10000, // Over 10s - detailed progress with ability to cancel
  },

  // Toast notifications for user feedback
  toast: {
    success:
      'bg-green-500 text-white rounded-lg p-4 shadow-lg border border-green-600',
    error:
      'bg-red-500 text-white rounded-lg p-4 shadow-lg border border-red-600',
    warning:
      'bg-yellow-500 text-white rounded-lg p-4 shadow-lg border border-yellow-600',
    info: 'bg-blue-500 text-white rounded-lg p-4 shadow-lg border border-blue-600',
    loading:
      'bg-gray-500 text-white rounded-lg p-4 shadow-lg border border-gray-600',
  },

  // Loading states with appropriate indicators
  loadingStates: {
    // Quick actions (0-1s) - Simple spinner
    spinner: {
      small:
        'w-4 h-4 border-2 border-white/30 border-t-white animate-spin rounded-full',
      medium:
        'w-6 h-6 border-2 border-white/30 border-t-white animate-spin rounded-full',
      large:
        'w-8 h-8 border-2 border-white/30 border-t-white animate-spin rounded-full',
    },

    // Medium actions (1-10s) - Progress indicators
    progress: {
      bar: 'w-full bg-gray-200 rounded-full h-2.5',
      fill: 'bg-purple-600 h-2.5 rounded-full transition-all duration-300',
    },

    // Long actions (10s+) - Detailed progress with cancel option
    detailed: {
      container: 'bg-white rounded-lg p-6 shadow-xl max-w-md',
      title: 'text-lg font-semibold text-gray-800 mb-2',
      description: 'text-sm text-gray-600 mb-4',
      progress: 'w-full bg-gray-200 rounded-full h-3 mb-4',
      progressFill:
        'bg-purple-600 h-3 rounded-full transition-all duration-300',
      cancel:
        'bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors',
    },
  },

  // Status indicators for continuous feedback
  status: {
    // Connection status
    connected: 'w-2 h-2 bg-green-500 rounded-full animate-pulse',
    connecting: 'w-2 h-2 bg-yellow-500 rounded-full animate-pulse',
    disconnected: 'w-2 h-2 bg-red-500 rounded-full animate-pulse',

    // Processing modes
    idle: 'w-2 h-2 bg-gray-400 rounded-full',
    processing: 'w-2 h-2 bg-blue-500 rounded-full animate-ping',
    complete: 'w-2 h-2 bg-green-500 rounded-full',
    error: 'w-2 h-2 bg-red-500 rounded-full animate-pulse',
  },

  // Input feedback states
  input: {
    normal:
      'border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200',
    success:
      'border-green-500 focus:border-green-500 focus:ring-2 focus:ring-green-200',
    error:
      'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200',
    loading: 'border-gray-300 bg-gray-50 cursor-wait',
  },

  // Button feedback states
  button: {
    // Normal states already in components.button
    loading: 'opacity-75 cursor-wait pointer-events-none',
    success: 'bg-green-500 text-white border-green-600',
    error: 'bg-red-500 text-white border-red-600',
  },

  // Error display components
  error: {
    container: 'bg-red-50 border border-red-200 rounded-lg p-4',
    icon: 'h-5 w-5 text-red-400 flex-shrink-0',
    title: 'text-sm font-medium text-red-800',
    message: 'text-sm text-red-700 mt-1',
    action: 'text-sm text-red-800 underline hover:text-red-900 cursor-pointer',
  },

  // Success feedback
  success: {
    container: 'bg-green-50 border border-green-200 rounded-lg p-4',
    icon: 'h-5 w-5 text-green-400 flex-shrink-0',
    title: 'text-sm font-medium text-green-800',
    message: 'text-sm text-green-700 mt-1',
  },

  // Processing mode indicators
  mode: {
    scanning: {
      icon: '📱',
      label: 'Scanning QR Code',
      description: 'Point camera at QR code',
    },
    connecting: {
      icon: '🔗',
      label: 'Connecting to Class',
      description: 'Joining class session',
    },
    submitting: {
      icon: '📤',
      label: 'Sending Response',
      description: 'Sharing your feedback',
    },
    loading: {
      icon: '⏳',
      label: 'Loading',
      description: 'Getting ready',
    },
  },
} as const;

// =============================================================================
// TIMING UTILITIES - For implementing P6 timing requirements
// =============================================================================

export const timing = {
  // Get appropriate feedback type based on expected duration
  getFeedbackType: (
    durationMs: number,
  ): 'instant' | 'fast' | 'moderate' | 'slow' => {
    if (durationMs <= feedback.timing.instant) return 'instant';
    if (durationMs <= feedback.timing.fast) return 'fast';
    if (durationMs <= feedback.timing.moderate) return 'moderate';
    return 'slow';
  },

  // Get appropriate loading indicator
  getLoadingIndicator: (durationMs: number) => {
    const type = timing.getFeedbackType(durationMs);
    switch (type) {
      case 'instant':
        return null; // No indicator needed
      case 'fast':
        return feedback.loadingStates.spinner;
      case 'moderate':
        return feedback.loadingStates.progress;
      case 'slow':
        return feedback.loadingStates.detailed;
      default:
        return feedback.loadingStates.spinner;
    }
  },
} as const;

// =============================================================================
// TERMINOLOGY SYSTEM - Consistent language and labels
// =============================================================================

export const terminology = {
  // Consistent app naming
  app: {
    name: 'VibeCheck',
    tagline: 'Real-time Classroom Engagement Tool',
  },

  // User roles
  roles: {
    instructor: 'Instructor', // Use instructor instead of mixing teacher/prof
    student: 'Student',
  },

  // Core concepts
  concepts: {
    session: 'Class Session', // Always use "Class Session" not just "session"
    vibeCheck: 'Check-in', // Use "Check-in" instead of "vibe check"
    feedback: 'Student Response',
  },

  // Action labels
  actions: {
    start: 'Start Class Check-in',
    join: 'Join Class',
    share: 'Share Class Code',
    scan: 'Scan QR Code',
    back: 'Back to Home',
    refresh: 'Refresh Data',
    copy: 'Copy Link',
  },

  // Status messages
  status: {
    loading: 'Loading...',
    connecting: 'Connecting...',
    success: 'Response sent successfully',
    error: 'Unable to connect',
    notFound: 'Class not found',
  },

  // Vibe labels (consistent across components)
  vibes: {
    'thumbs-up': {
      emoji: '👍',
      label: 'Everything is clear',
      shortLabel: 'Clear',
    },
    confused: {
      emoji: '🤔',
      label: 'I need help',
      shortLabel: 'Need Help',
    },
    sleepy: {
      emoji: '😴',
      label: 'I need a break',
      shortLabel: 'Need Break',
    },
  },
} as const;

// =============================================================================
// VISUAL EMPHASIS SYSTEM - P5: Direct Attention Implementation
// =============================================================================

export const emphasis = {
  // Visual hierarchy levels - use sparingly and with purpose
  hierarchy: {
    // Critical information that requires immediate attention
    critical: {
      text: 'text-red-600 font-bold',
      background: 'bg-red-100 border-2 border-red-500',
      button: 'bg-red-600 text-white font-bold shadow-lg ring-4 ring-red-200',
      icon: 'text-red-600 animate-pulse',
    },

    // Primary actions and key information
    primary: {
      text: 'text-gray-900 font-semibold',
      background: 'bg-blue-50 border border-blue-200',
      button: 'bg-blue-600 text-white font-semibold shadow-md hover:shadow-lg',
      icon: 'text-blue-600',
    },

    // Secondary information that supports primary content
    secondary: {
      text: 'text-gray-700 font-medium',
      background: 'bg-gray-50 border border-gray-200',
      button: 'bg-gray-200 text-gray-800 font-medium hover:bg-gray-300',
      icon: 'text-gray-600',
    },

    // Muted information that shouldn't compete for attention
    muted: {
      text: 'text-gray-500',
      background: 'bg-gray-25',
      button: 'bg-transparent text-gray-500 hover:text-gray-700',
      icon: 'text-gray-400',
    },
  },

  // State-based emphasis patterns
  states: {
    // Success states - for completed actions
    success: {
      text: 'text-green-700 font-medium',
      background: 'bg-green-50 border border-green-200',
      accent: 'border-l-4 border-green-500',
      icon: 'text-green-600',
    },

    // Warning states - for important but non-critical information
    warning: {
      text: 'text-amber-700 font-medium',
      background: 'bg-amber-50 border border-amber-200',
      accent: 'border-l-4 border-amber-500',
      icon: 'text-amber-600',
    },

    // Error states - for problems that need attention
    error: {
      text: 'text-red-700 font-medium',
      background: 'bg-red-50 border border-red-200',
      accent: 'border-l-4 border-red-500',
      icon: 'text-red-600',
    },

    // Information states - for neutral informational content
    info: {
      text: 'text-blue-700 font-medium',
      background: 'bg-blue-50 border border-blue-200',
      accent: 'border-l-4 border-blue-500',
      icon: 'text-blue-600',
    },
  },

  // Context-specific emphasis patterns
  context: {
    // Form elements that need attention
    form: {
      required: 'after:content-["*"] after:text-red-500 after:ml-1',
      error: 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200',
      success:
        'border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200',
    },

    // Navigation elements
    navigation: {
      active:
        'bg-purple-100 text-purple-700 font-semibold border-r-4 border-purple-500',
      inactive: 'text-gray-600 hover:text-gray-900 hover:bg-gray-50',
    },

    // Data visualization emphasis
    data: {
      highlight: 'ring-4 ring-blue-200 bg-blue-50 transform scale-105',
      normal: 'hover:bg-gray-50 transition-all duration-200',
      muted: 'opacity-60',
    },
  },

  // Animation patterns for drawing attention
  animation: {
    // Subtle attention-drawing animations
    subtle: {
      pulse: 'animate-pulse-glow',
      bounce: 'animate-bounce-gentle',
      scale: 'animate-scale-pulse',
    },

    // More noticeable animations for critical elements
    noticeable: {
      shake: 'animate-shake',
      glow: 'animate-pulse-glow animate-bounce-gentle',
      urgent: 'animate-pulse bg-red-100 border-red-300',
    },
  },
} as const;

// =============================================================================
// VISUAL HIERARCHY UTILITIES - Helper functions for consistent emphasis
// =============================================================================

export const visualHierarchy = {
  // Function to get appropriate text styling based on importance
  getTextEmphasis: (level: keyof typeof emphasis.hierarchy) => {
    return emphasis.hierarchy[level].text;
  },

  // Function to get appropriate button styling based on action priority
  getButtonEmphasis: (level: keyof typeof emphasis.hierarchy) => {
    return emphasis.hierarchy[level].button;
  },

  // Function to get state-based styling
  getStateEmphasis: (
    state: keyof typeof emphasis.states,
    element: 'text' | 'background' | 'accent' | 'icon',
  ) => {
    return emphasis.states[state][element];
  },

  // Function to determine if an element should have emphasis
  shouldEmphasize: (context: {
    isImportant?: boolean;
    isActionable?: boolean;
    hasError?: boolean;
    isSuccess?: boolean;
    isActive?: boolean;
  }) => {
    // Only emphasize when there's a clear reason
    return (
      context.isImportant ||
      context.hasError ||
      context.isSuccess ||
      context.isActive
    );
  },
} as const;

// =============================================================================
// ACCESSIBILITY PATTERNS - Ensuring emphasis is accessible
// =============================================================================

export const accessibility = {
  // Focus patterns that provide clear visual indication
  focus: {
    default:
      'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2',
    strong:
      'focus:outline-none focus:ring-4 focus:ring-purple-500 focus:ring-offset-2',
    error:
      'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
  },

  // Screen reader patterns
  screenReader: {
    only: 'sr-only',
    focusable:
      'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4',
  },

  // Color contrast patterns
  contrast: {
    high: 'text-gray-900 bg-white',
    medium: 'text-gray-700 bg-gray-50',
    low: 'text-gray-600 bg-gray-100',
  },
} as const;

// =============================================================================
// UTILITY FUNCTIONS - Helper functions for consistent styling
// =============================================================================

/**
 * Combines design system classes with custom classes
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Gets consistent button classes based on variant
 */
export function getButtonClasses(
  variant: keyof typeof components.button,
  disabled = false,
): string {
  const baseClasses = components.button[variant];
  return disabled ? cn(baseClasses, components.button.disabled) : baseClasses;
}

/**
 * Gets consistent icon classes based on size
 */
export function getIconClasses(size: keyof typeof icons.sizes): string {
  return icons.sizes[size];
}

/**
 * Gets consistent vibe data
 */
export function getVibeData(vibeType: keyof typeof terminology.vibes) {
  return terminology.vibes[vibeType];
}

// =============================================================================
// EXPORT ALL DESIGN TOKENS
// =============================================================================

export const designSystem = {
  colors,
  typography,
  components,
  icons,
  animations,
  terminology,
  emphasis,
  visualHierarchy,
  accessibility,
  feedback,
  timing,
} as const;

export default designSystem;
