'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  HelpCircle,
  X,
  ChevronRight,
  ChevronLeft,
  Book,
  Lightbulb,
  Play,
  AlertCircle,
  Info,
} from 'lucide-react';
import { terminology } from '@/lib/design-system';
import { hasSeenFirstTimePopup, markFirstTimePopupShown } from '@/lib/cookies';
import { MetricsClient } from '@/lib/metrics-client';

interface HelpTopic {
  id: string;
  title: string;
  description: string;
  category: 'getting-started' | 'features' | 'troubleshooting' | 'tips';
  content: string;
  relatedTopics?: string[];
  videoUrl?: string;
}

interface TooltipHelpProps {
  content: string;
  title?: string;
  trigger?: 'hover' | 'click';
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
  context?: string; // For situation-appropriate help
}

interface HelpSystemProps {
  context?: 'landing' | 'student' | 'host' | 'scanning' | 'error';
  className?: string;
}

// Context-sensitive help content
const helpTopics: Record<string, HelpTopic[]> = {
  landing: [
    {
      id: 'getting-started-instructor',
      title: 'Starting Your First Class Check-in',
      description: 'Learn how to create and manage class sessions',
      category: 'getting-started',
      content: `
<h1>Starting Your First Class Check-in</h1>
<ol>
  <li><strong>Click "Start Class Check-in"</strong> to create a new session</li>
  <li><strong>Share the QR code</strong> that appears with your students</li>
  <li><strong>Monitor responses</strong> in real-time on your dashboard</li>
  <li><strong>End the session</strong> when done to view summary</li>
</ol>
<h2>Tips for Success</h2>
<ul>
  <li>Position the QR code where all students can see it</li>
  <li>Give students time to join before starting</li>
  <li>Use check-ins at key points during your lesson</li>
</ul>
      `,
      relatedTopics: ['sharing-codes', 'monitoring-responses'],
    },
    {
      id: 'getting-started-student',
      title: 'Joining a Class Check-in',
      description: "How to participate in your instructor's check-in",
      category: 'getting-started',
      content: `
<h1>Joining a Class Check-in</h1>
<ol>
  <li><strong>Tap "Join Class"</strong> on the home screen</li>
  <li><strong>Scan the QR code</strong> displayed by your instructor</li>
  <li><strong>Select how you're feeling</strong> using the response buttons</li>
  <li><strong>Your response is sent anonymously</strong> to your instructor</li>
</ol>
<h2>Your Privacy</h2>
<ul>
  <li>Responses are completely anonymous</li>
  <li>Your instructor sees overall class trends, not individual responses</li>
</ul>
      `,
      relatedTopics: ['scanning-qr', 'privacy-info'],
    },
    {
      id: 'effective-teaching-tips',
      title: 'Effective Teaching with VibeCheck',
      description: 'Best practices for maximizing classroom engagement',
      category: 'tips',
      content: `
<h1>Effective Teaching with VibeCheck</h1>
<h2>Timing Your Check-ins</h2>
<ul>
  <li><strong>Start of class</strong>: Gauge initial energy and readiness</li>
  <li><strong>After explanations</strong>: Check if concepts are clear</li>
  <li><strong>Mid-lesson</strong>: Monitor attention and fatigue levels</li>
  <li><strong>Before activities</strong>: Ensure students are ready to participate</li>
</ul>
<h2>Responding to Feedback</h2>
<ul>
  <li><strong>Many 🤔 signals</strong>: Pause and ask for specific questions</li>
  <li><strong>High 😴 responses</strong>: Take a break or change activity</li>
  <li><strong>Consistent 👍</strong>: You're on the right track, continue</li>
</ul>
<h2>Creating Safe Spaces</h2>
<ul>
  <li>Emphasize that all feedback is valuable</li>
  <li>Thank students for honest responses</li>
  <li>Use aggregate data, never single out individuals</li>
</ul>
      `,
      relatedTopics: ['interpreting-results', 'response-meanings'],
    },
    {
      id: 'student-engagement-tips',
      title: 'Maximizing Student Engagement',
      description: 'Tips for encouraging honest, helpful feedback',
      category: 'tips',
      content: `
<h1>Maximizing Student Engagement</h1>
<h2>Encouraging Participation</h2>
<ul>
  <li>Explain the anonymous nature of responses</li>
  <li>Share how feedback helps improve learning</li>
  <li>Make it clear that all responses are welcome</li>
  <li>Lead by example - be receptive to feedback</li>
</ul>
<h2>Building Trust</h2>
<ul>
  <li>Never try to identify who gave what response</li>
  <li>Act on the feedback you receive</li>
  <li>Thank students for their honest input</li>
  <li>Create a judgment-free environment</li>
</ul>
<h2>Consistency Tips</h2>
<ul>
  <li>Use VibeCheck regularly, not just during problems</li>
  <li>Check in at natural transition points</li>
  <li>Keep sessions short to maintain engagement</li>
  <li>Celebrate when feedback shows improvement</li>
</ul>
      `,
      relatedTopics: ['response-meanings', 'privacy-info'],
    },
  ],
  student: [
    {
      id: 'response-meanings',
      title: 'Understanding Response Options',
      description: 'What each feedback option means',
      category: 'features',
      content: `
<h1>Response Options Explained</h1>
<h2>👍 "Everything is clear"</h2>
<p>Use when you understand the material and are ready to continue.</p>
<h2>🤔 "I need help"</h2>
<p>Use when you're confused or need clarification on the topic.</p>
<h2>😴 "I need a break"</h2>
<p>Use when you're feeling tired or need a mental break.</p>
<h2>When to Respond</h2>
<ul>
  <li>Respond honestly - it helps your instructor teach better</li>
  <li>You can change your response anytime during the check-in</li>
  <li>Your response is anonymous</li>
</ul>
      `,
      relatedTopics: ['privacy-info', 'changing-responses'],
    },
    {
      id: 'effective-participation-tips',
      title: 'Making the Most of Class Check-ins',
      description: 'How to use VibeCheck to enhance your learning',
      category: 'tips',
      content: `
<h1>Making the Most of Class Check-ins</h1>
<h2>Be Honest with Your Responses</h2>
<ul>
  <li>Your instructor can't help if they don't know you're struggling</li>
  <li>Anonymous responses mean no judgment - speak your truth</li>
  <li>Different responses at different times are perfectly normal</li>
</ul>
<h2>Use Responses Strategically</h2>
<ul>
  <li><strong>👍 When</strong>: You genuinely understand and want to continue</li>
  <li><strong>🤔 When</strong>: You're confused, need examples, or want clarification</li>
  <li><strong>😴 When</strong>: You need a break, change of pace, or re-energizing</li>
</ul>
<h2>Engage with the Process</h2>
<ul>
  <li>Respond regularly throughout the session</li>
  <li>Pay attention to how your instructor adjusts based on feedback</li>
  <li>Remember your response helps your entire class learn better</li>
</ul>
<h2>Privacy and Comfort</h2>
<ul>
  <li>Your responses are completely anonymous</li>
  <li>Feel free to be honest - there's no "wrong" response</li>
  <li>Your instructor sees only trends, never individual responses</li>
</ul>
      `,
      relatedTopics: ['response-meanings', 'privacy-info'],
    },
  ],
  host: [
    {
      id: 'interpreting-results',
      title: 'Reading Your Class Dashboard',
      description: 'Understanding student feedback patterns',
      category: 'features',
      content: `
<h1>Understanding Your Dashboard</h1>
<h2>Response Patterns</h2>
<ul>
  <li><strong>Mostly 👍</strong>: Class is following well, continue current pace</li>
  <li><strong>Many 🤔</strong>: Slow down, provide clarification or examples</li>
  <li><strong>Several 😴</strong>: Consider a break or change activity</li>
</ul>
<h2>Real-time Adjustments</h2>
<ul>
  <li>Responses update live - watch for trends</li>
  <li>Address concerns immediately when you see them</li>
  <li>Use patterns to adjust your teaching pace</li>
</ul>
<p><strong>Privacy Note</strong>: Individual responses are anonymous - you see only aggregate data.</p>
      `,
      relatedTopics: ['response-meanings', 'teaching-tips'],
    },
    {
      id: 'advanced-teaching-strategies',
      title: 'Advanced Teaching Strategies',
      description: 'Professional techniques for using VibeCheck effectively',
      category: 'tips',
      content: `
<h1>Advanced Teaching Strategies</h1>
<h2>Reading the Room Digitally</h2>
<ul>
  <li><strong>Mixed responses</strong>: Normal - address the 🤔 group without stopping 👍 learners</li>
  <li><strong>Sudden changes</strong>: Look for external factors (time of day, activity transitions)</li>
  <li><strong>Consistent patterns</strong>: May indicate systemic issues with pace or content</li>
</ul>
<h2>Responsive Teaching Techniques</h2>
<ul>
  <li><strong>For 🤔 responses</strong>: Use "Let me explain that differently" instead of just repeating</li>
  <li><strong>For 😴 responses</strong>: Change modality (visual to auditory, passive to active)</li>
  <li><strong>For 👍 responses</strong>: Acknowledge progress and provide enrichment opportunities</li>
</ul>
<h2>Creating Feedback Culture</h2>
<ul>
  <li>Model how to use feedback constructively</li>
  <li>Celebrate when students give honest feedback</li>
  <li>Show how you adjust based on their input</li>
  <li>Make check-ins a routine part of your teaching</li>
</ul>
<h2>Professional Development</h2>
<ul>
  <li>Track your response patterns over time</li>
  <li>Identify your most engaging teaching segments</li>
  <li>Use data to refine your instructional strategies</li>
</ul>
      `,
      relatedTopics: ['interpreting-results', 'response-meanings'],
    },
  ],
  scanning: [
    {
      id: 'scanning-troubleshooting',
      title: 'QR Code Scanning Help',
      description: 'Solving common scanning issues',
      category: 'troubleshooting',
      content: `
<h1>QR Code Scanning Issues</h1>
<h2>Common Problems & Solutions</h2>
<h3>Camera Not Working</h3>
<ol>
  <li>Allow camera permissions when prompted</li>
  <li>Ensure good lighting on the QR code</li>
  <li>Hold device steady and at arm's length</li>
</ol>
<h3>Can't Find QR Code</h3>
<ol>
  <li>Make sure you can see the entire QR code</li>
  <li>Try different angles or distances</li>
  <li>Ask instructor to make QR code larger</li>
</ol>
<h3>"Invalid Code" Error</h3>
<ol>
  <li>Ensure you're scanning a VibeCheck QR code</li>
  <li>Ask instructor to generate a new code</li>
  <li>Try closing and reopening the scanner</li>
</ol>
      `,
      relatedTopics: ['camera-permissions', 'joining-class'],
    },
    {
      id: 'scanning-optimization-tips',
      title: 'QR Code Scanning Best Practices',
      description: 'Tips for quick and reliable QR code scanning',
      category: 'tips',
      content: `
<h1>QR Code Scanning Best Practices</h1>
<h2>Optimal Scanning Conditions</h2>
<ul>
  <li><strong>Good lighting</strong>: Avoid shadows and glare on the QR code</li>
  <li><strong>Steady hands</strong>: Hold your device firmly to prevent blur</li>
  <li><strong>Proper distance</strong>: Arm's length usually works best</li>
  <li><strong>Clear view</strong>: Make sure the entire QR code is visible</li>
</ul>
<h2>Device Positioning</h2>
<ul>
  <li><strong>Straight angle</strong>: Hold device parallel to the QR code</li>
  <li><strong>Fill the frame</strong>: QR code should take up most of the camera view</li>
  <li><strong>Avoid tilting</strong>: Keep your device level for best results</li>
</ul>
<h2>Troubleshooting Quick Tips</h2>
<ul>
  <li><strong>Too close</strong>: Back away if code appears too large</li>
  <li><strong>Too far</strong>: Move closer if code appears too small</li>
  <li><strong>Blurry</strong>: Hold steady and wait for camera to focus</li>
  <li><strong>Not scanning</strong>: Try tapping the screen to focus manually</li>
</ul>
<h2>Alternative Methods</h2>
<ul>
  <li>If QR scanning isn't working, ask your instructor for the manual code</li>
  <li>You can also try using your phone's built-in camera app</li>
  <li>Some devices have QR code readers in the control panel</li>
</ul>
      `,
      relatedTopics: ['scanning-troubleshooting', 'joining-class'],
    },
  ],
  error: [
    {
      id: 'connection-issues',
      title: 'Connection Problems',
      description: 'Fixing network and connectivity issues',
      category: 'troubleshooting',
      content: `
<h1>Connection Issues</h1>
<h2>Network Problems</h2>
<ol>
  <li><strong>Check your internet connection</strong></li>
  <li><strong>Try refreshing the page</strong></li>
  <li><strong>Switch between WiFi and mobile data</strong></li>
</ol>
<h2>Session Not Found</h2>
<ul>
  <li>The class may have ended</li>
  <li>Check if you have the correct QR code</li>
  <li>Ask your instructor to verify the session is active</li>
</ul>
<h2>Can't Send Response</h2>
<ol>
  <li>Check your internet connection</li>
  <li>Wait a moment and try again</li>
  <li>Refresh the page if the problem persists</li>
</ol>
      `,
      relatedTopics: ['troubleshooting-guide', 'getting-help'],
    },
    {
      id: 'error-prevention-tips',
      title: 'Preventing Common Issues',
      description: 'Tips to avoid problems before they happen',
      category: 'tips',
      content: `
<h1>Preventing Common Issues</h1>
<h2>For Students</h2>
<ul>
  <li><strong>Check your internet</strong>: Test your connection before class</li>
  <li><strong>Update your browser</strong>: Use the latest version for best performance</li>
  <li><strong>Clear browser cache</strong>: If you experience repeated issues</li>
  <li><strong>Allow permissions</strong>: Grant camera access when prompted</li>
</ul>
<h2>For Instructors</h2>
<ul>
  <li><strong>Test before class</strong>: Create a test session to verify everything works</li>
  <li><strong>Have backup plans</strong>: Know how to handle technical issues gracefully</li>
  <li><strong>Keep sessions active</strong>: Don't leave sessions idle for too long</li>
  <li><strong>Monitor connection</strong>: Watch for students having trouble joining</li>
</ul>
<h2>Network Optimization</h2>
<ul>
  <li><strong>Use WiFi when possible</strong>: Generally more stable than mobile data</li>
  <li><strong>Close unused apps</strong>: Free up bandwidth for better performance</li>
  <li><strong>Choose good locations</strong>: Avoid areas with poor signal</li>
  <li><strong>Have alternatives ready</strong>: Mobile hotspot as backup</li>
</ul>
<h2>Recovery Strategies</h2>
<ul>
  <li><strong>Refresh often</strong>: When in doubt, reload the page</li>
  <li><strong>Try different browsers</strong>: Switch if one isn't working</li>
  <li><strong>Use mobile data</strong>: Switch networks if WiFi is problematic</li>
  <li><strong>Ask for help</strong>: Don't hesitate to reach out to your instructor</li>
</ul>
      `,
      relatedTopics: ['connection-issues', 'troubleshooting-guide'],
    },
  ],
};

// Contextual tips and recommendations
const contextualTips: Record<string, string[]> = {
  landing: [
    "Teachers: Click 'Start Class Check-in' to create a session",
    "Students: Tap 'Scan QR Code' to join a class",
    'Works on any device with a camera',
  ],
  student: [
    'Your responses are completely anonymous',
    'You can change your response anytime during the check-in',
    'Honest feedback helps your instructor teach better',
  ],
  host: [
    'Watch for patterns rather than individual responses',
    'Address 🤔 responses by providing clarification',
    'Consider breaks when you see many 😴 responses',
  ],
  scanning: [
    'Ensure good lighting when scanning QR codes',
    "Hold your device steady at arm's length",
    'The entire QR code must be visible in the camera',
  ],
  error: [
    'Most issues are resolved by refreshing the page',
    'Check your internet connection first',
    'Contact your IT support if problems persist',
  ],
};

export function TooltipHelp({
  content,
  title,
  trigger = 'hover',
  position = 'top',
  align = 'center',
  children,
  context, // Reserved for future context-specific tooltip behavior
}: TooltipHelpProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState(position);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Note: context parameter is reserved for future context-specific features
  // Currently unused but maintained for API consistency
  void context;

  useEffect(() => {
    if (isVisible && tooltipRef.current && triggerRef.current) {
      const tooltip = tooltipRef.current;
      const trigger = triggerRef.current;
      const rect = trigger.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();

      // Adjust position if tooltip would go off-screen
      let newPosition = position;

      if (position === 'top' && rect.top - tooltipRect.height < 10) {
        newPosition = 'bottom';
      } else if (
        position === 'bottom' &&
        rect.bottom + tooltipRect.height > window.innerHeight - 10
      ) {
        newPosition = 'top';
      } else if (position === 'left' && rect.left - tooltipRect.width < 10) {
        newPosition = 'right';
      } else if (
        position === 'right' &&
        rect.right + tooltipRect.width > window.innerWidth - 10
      ) {
        newPosition = 'left';
      }

      setTooltipPosition(newPosition);
    }
  }, [isVisible, position]);

  const handleShow = () => setIsVisible(true);
  const handleHide = () => setIsVisible(false);

  const getTooltipClasses = () => {
    const baseClasses =
      'absolute z-50 px-3 py-2 text-sm bg-white text-gray-900 rounded-lg shadow-lg min-w-60 max-w-2xl';
    const alignClasses = {
      center: 'left-1/2 transform -translate-x-1/2',
      left: 'left-0',
      right: 'right-0',
    };
    const positions = {
      top: `bottom-full mb-2 ${alignClasses[align]}`,
      bottom: `top-full mt-2 ${alignClasses[align]}`,
      left: 'right-full mr-2 top-1/2 transform -translate-y-1/2',
      right: 'left-full ml-2 top-1/2 transform -translate-y-1/2',
    };

    return `${baseClasses} ${positions[tooltipPosition]}`;
  };

  const triggerProps =
    trigger === 'hover'
      ? {
          onMouseEnter: handleShow,
          onMouseLeave: handleHide,
        }
      : {
          onClick: () => setIsVisible(!isVisible),
        };

  return (
    <div className="relative inline-block" ref={triggerRef} {...triggerProps}>
      {children}
      {isVisible && (
        <div ref={tooltipRef} className={getTooltipClasses()}>
          {title && <div className="font-semibold mb-1">{title}</div>}
          <div>{content}</div>
          {/* Arrow */}
          <div
            className={`absolute w-2 h-2 bg-gray-900 transform rotate-45 ${
              tooltipPosition === 'top'
                ? `top-full -mt-1 ${
                    align === 'center'
                      ? 'left-1/2 -translate-x-1/2'
                      : align === 'left'
                      ? 'left-4'
                      : 'right-4'
                  }`
                : tooltipPosition === 'bottom'
                ? `bottom-full -mb-1 ${
                    align === 'center'
                      ? 'left-1/2 -translate-x-1/2'
                      : align === 'left'
                      ? 'left-4'
                      : 'right-4'
                  }`
                : tooltipPosition === 'left'
                ? 'left-full top-1/2 -translate-y-1/2 -ml-1'
                : 'right-full top-1/2 -translate-y-1/2 -mr-1'
            }`}
          />
        </div>
      )}
    </div>
  );
}

export default function HelpSystem({
  context = 'landing',
  className = '',
}: HelpSystemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentCategory, setCurrentCategory] =
    useState<string>('getting-started');
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic | null>(null);
  const [showContextTips, setShowContextTips] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const contextTopics = helpTopics[context] || [];
  const contextTips = contextualTips[context] || [];

  const categories = useMemo(() => {
    const allCategories = [
      { id: 'getting-started', label: 'Getting Started', icon: Play },
      { id: 'features', label: 'Features', icon: Book },
      { id: 'troubleshooting', label: 'Troubleshooting', icon: AlertCircle },
      { id: 'tips', label: 'Tips & Best Practices', icon: Lightbulb },
    ];
    return allCategories.filter(category =>
      contextTopics.some(topic => topic.category === category.id),
    );
  }, [contextTopics]);

  useEffect(() => {
    const currentCategoryIsValid = categories.some(
      c => c.id === currentCategory,
    );
    if (!currentCategoryIsValid && categories.length > 0) {
      setCurrentCategory(categories[0].id);
    }
  }, [categories, currentCategory]);

  // Check if mobile on mount and window resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // Mobile detection
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Check if user has seen the first time popup on component mount
  useEffect(() => {
    // Only check after component mounts (client-side) and only on mobile
    if (isMobile) {
      const hasSeenPopup = hasSeenFirstTimePopup();
      setShowContextTips(!hasSeenPopup);
    } else {
      // On desktop, don't show the popup (let the wizard handle it)
      setShowContextTips(false);
    }
  }, [isMobile]);

  // Handle ESC key for tips
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showContextTips) {
        setShowContextTips(false);
        markFirstTimePopupShown();
      }
    };

    if (showContextTips) {
      document.addEventListener('keydown', handleEscKey);
      return () => document.removeEventListener('keydown', handleEscKey);
    }
  }, [showContextTips]);

  const filteredTopics = contextTopics.filter(
    (topic) => topic.category === currentCategory,
  );

  const handleTopicSelect = (topic: HelpTopic) => {
    setSelectedTopic(topic);
    // Log help menu click
    MetricsClient.logHelpMenuClick(topic.id, topic.title);
  };

  const handleBack = () => {
    setSelectedTopic(null);
  };

  useEffect(() => {
    if (selectedTopic) {
      console.log('Selected topic:', selectedTopic);
      const contentElement = document.querySelector(
        '[data-testid="help-topic-content"]',
      );
      console.log('Found element:', contentElement);
      if (contentElement) {
        contentElement.innerHTML = selectedTopic.content;
        console.log('Set innerHTML to:', selectedTopic.content);
      }
    }
  }, [selectedTopic]);

  return (
    <>
      {/* Help Button - Always Accessible */}
      <TooltipHelp
        content="Get help and guidance for using VibeCheck"
        title="Help & Support"
        context={context}
      >
        <button
          onClick={() => {
            setIsOpen(true);
            // Log help menu opened
            MetricsClient.logHelpMenuOpen();
          }}
          className={`p-3 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all duration-200 backdrop-blur-sm border border-white/30 ${className}`}
          aria-label="Open help and support"
        >
          <HelpCircle className="h-6 w-6" />
        </button>
      </TooltipHelp>

      {/* Contextual Tips - Proactive Recommendations */}
      {contextTips.length > 0 && showContextTips && isMobile && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-sm sm:max-w-md mx-auto px-4">
          <div className="p-4 sm:p-6 bg-white border border-blue-200 rounded-lg shadow-lg backdrop-blur-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-bold text-blue-800 mb-2">
                    First time here?
                  </h4>
                  <ul className="text-xs sm:text-sm text-blue-700 space-y-1 sm:space-y-2">
                    {contextTips.map((tip: string, index: number) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1 text-xs">•</span>
                        <span className="leading-relaxed">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowContextTips(false);
                  markFirstTimePopupShown();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors ml-2 flex-shrink-0"
                aria-label="Close tips"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          tabIndex={-1}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <HelpCircle className="h-6 w-6 text-blue-600" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {terminology.app.name} Help Center
                  </h2>
                  <p className="text-sm text-gray-600">
                    Context:{' '}
                    {context.charAt(0).toUpperCase() + context.slice(1)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close help center"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex h-[calc(90vh-120px)]">
              {!selectedTopic ? (
                <>
                  {/* Sidebar - Categories */}
                  <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 mb-3">
                        Categories
                      </h3>
                      <nav className="space-y-1">
                        {categories.map((category) => {
                          const Icon = category.icon;
                          return (
                            <button
                              key={category.id}
                              onClick={() => setCurrentCategory(category.id)}
                              className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                                currentCategory === category.id
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'text-gray-700 hover:bg-gray-100'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                              <span className="text-sm font-medium">
                                {category.label}
                              </span>
                            </button>
                          );
                        })}
                      </nav>
                    </div>
                  </div>

                  {/* Main Content - Topics */}
                  <div className="flex-1 overflow-y-auto">
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        {
                          categories.find((c) => c.id === currentCategory)
                            ?.label
                        }
                      </h3>

                      {filteredTopics.length > 0 ? (
                        <div className="space-y-3">
                          {filteredTopics.map((topic) => (
                            <button
                              key={topic.id}
                              onClick={() => handleTopicSelect(topic)}
                              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium text-gray-900 mb-1">
                                    {topic.title}
                                  </h4>
                                  <p className="text-sm text-gray-600">
                                    {topic.description}
                                  </p>
                                </div>
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Book className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h4 className="text-lg font-medium text-gray-900 mb-2">
                            No help topics available
                          </h4>
                          <p className="text-gray-600">
                            Help content for this category is coming soon.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                /* Topic Detail View */
                <div className="flex-1 overflow-y-auto">
                  <div className="p-6">
                    <button
                      onClick={handleBack}
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-4"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="text-sm font-medium">
                        Back to topics
                      </span>
                    </button>

                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedTopic.title}
                    </h2>
                    <p className="text-gray-600 mb-6">
                      {selectedTopic.description}
                    </p>

                    <div
                      data-testid="help-topic-content"
                      className="prose prose-sm max-w-none text-gray-800"
                    />

                    {selectedTopic.relatedTopics &&
                      selectedTopic.relatedTopics.length > 0 && (
                        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2">
                            Related Topics
                          </h4>
                          <div className="space-y-1">
                            {selectedTopic.relatedTopics.map((relatedId) => {
                              const related = contextTopics.find(
                                (t) => t.id === relatedId,
                              );
                              return related ? (
                                <button
                                  key={related.id}
                                  onClick={() => handleTopicSelect(related)}
                                  className="block text-sm text-blue-600 hover:text-blue-700"
                                >
                                  {related.title}
                                </button>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Hook for easy tooltip integration
export function useTooltipHelp() {
  return { TooltipHelp };
}

// Quick help button for specific contexts
export function QuickHelp({
  topic,
  context,
}: {
  topic: string;
  context: string;
}) {
  const helpContent = contextualTips[context]?.find((tip) =>
    tip.toLowerCase().includes(topic.toLowerCase()),
  );

  if (!helpContent) return null;

  return (
    <TooltipHelp
      content={helpContent}
      title="Quick Tip"
      trigger="click"
      context={context}
    >
      <button
        className="ml-2 text-blue-500 hover:text-blue-600"
        aria-label={`Get help with ${topic}`}
      >
        <HelpCircle className="h-4 w-4" />
      </button>
    </TooltipHelp>
  );
}
