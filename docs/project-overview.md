# VibeCheck - Real-time Classroom Engagement Tool

## Overview

VibeCheck is a modern, real-time web application designed to bridge the communication gap between educators and students during live instruction. It provides an anonymous, frictionless way for students to express their understanding and engagement level, while giving educators immediate insights into their classroom's collective state.

## Purpose & Vision

### The Educational Challenge

In traditional classroom settings, instructors often struggle to gauge whether students are following along, need clarification, or require a break. Students may hesitate to interrupt or ask questions due to social pressure, fear of judgment, or cultural norms. This communication gap can lead to:

- Students falling behind without instructors realizing
- Missed opportunities to adjust pacing or clarify concepts
- Decreased engagement and learning outcomes
- Inefficient use of class time

### The VibeCheck Solution

VibeCheck solves this problem by providing:

- **Anonymous feedback channels** that remove social barriers
- **Real-time insights** for instructors to adjust their teaching dynamically
- **Minimal disruption** to the learning flow
- **Universal accessibility** across devices and technical skill levels

## Core Features

### For Educators (Hosts)

#### 1. **Instant Class Creation**

- One-click session creation with unique class codes
- No registration or setup required
- Immediate QR code generation for easy sharing

#### 2. **Real-time Dashboard**

- Live visualization of student responses
- Heat map showing class engagement patterns
- Participant count and connection status
- Historical view of recent feedback trends

#### 3. **Flexible Sharing Options**

- QR code display for camera-based joining
- Direct link sharing for digital distribution
- Copy-to-clipboard functionality for quick sharing

#### 4. **Session Management**

- Pause/resume real-time updates during focused teaching
- Manual refresh for on-demand updates
- Clean session termination with participant notifications

### For Students (Participants)

#### 1. **Effortless Joining**

- QR code scanning with built-in camera interface
- Direct link access from shared URLs
- No app installation or account creation required

#### 2. **Intuitive Feedback**

- Three clear response options with universal symbols:
  - 👍 "I understand" - Everything is clear, ready to continue
  - 🤔 "I need help" - Requires clarification or support
  - 😴 "I need a break" - Energy is low, needs a pause

#### 3. **Anonymous Expression**

- Complete anonymity with no personal data collection
- Safe space for honest feedback without judgment
- Multiple submissions allowed throughout the session

#### 4. **Immediate Confirmation**

- Visual feedback when responses are sent
- Connection status indicators
- Clear navigation to rejoin if needed

## Technical Architecture

### Technology Stack

- **Frontend Framework**: Next.js 15 with App Router
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS v4 for modern, responsive design
- **Package Management**: Yarn Berry (v4.9.2)
- **Real-time Updates**: Polling-based system (2-second intervals)
- **QR Code Handling**: qrcode & qr-scanner libraries
- **Icons**: Lucide React for consistent iconography
- **State Management**: React hooks with local state
- **Error Handling**: Winston logging with structured error tracking

### Application Structure

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── page.tsx           # Landing page with create/join options
│   ├── scan/              # QR scanner interface
│   ├── session/           # Student participation interface
│   │   └── [sessionId]/
│   │       └── host/      # Educator dashboard
│   └── api/               # Server endpoints
│       ├── sessions/      # Session creation and data retrieval
│       └── vibes/         # Student feedback submission
├── components/            # Reusable React components
├── lib/                   # Shared utilities and business logic
└── types/                 # TypeScript type definitions
```

### Data Flow

1. **Session Creation**: Educator clicks "Start Class Check-in" → Unique session ID generated
2. **Student Access**: QR code or link shared → Students scan/click to join
3. **Feedback Loop**: Students submit responses → Real-time aggregation → Dashboard updates
4. **Live Monitoring**: Educator sees collective class state → Adjusts teaching accordingly

### Component Architecture

#### Core Components

- **`LandingPage`**: Entry point with clear create/join options
- **`QRScanner`**: Camera-based QR code scanning with error handling
- **`VibeHeatMap`**: Real-time visualization with bar charts and trends
- **`VibeButtons`**: Student response interface with immediate feedback
- **`QRCodeDisplay`**: Modal for displaying and sharing class codes

#### Utility Components

- **`ContextMenu`**: Right-click shortcuts for power users
- **`ConfirmationDialog`**: Safe exit confirmations for active sessions
- **`ShortcutHelper`**: Keyboard shortcut guidance and management

## User Experience Design

### Workflow Simplicity

#### Educator Workflow (2 steps)

1. Click "Start Class Check-in"
2. Share QR code/link with students

#### Student Workflow (1 step)

1. Scan QR code → Select feeling → Continue learning

### Error Prevention & Recovery

- **Connection Issues**: Automatic retry with clear status indicators
- **Session Expiration**: Graceful handling with new session options
- **Device Compatibility**: Responsive design for all screen sizes
- **Network Problems**: Offline-ready components with retry mechanisms

### Accessibility Features

- **Keyboard Navigation**: Full keyboard support with logical tab order
- **Screen Reader Support**: ARIA labels and semantic HTML structure
- **High Contrast**: Color combinations that meet WCAG standards
- **Touch Accessibility**: 44px minimum touch targets for mobile users
- **Reduced Motion**: Respects user preferences for animation

## Use Cases & Applications

### Educational Settings

#### Traditional Classrooms

- Lecture comprehension checks
- Concept clarification requests
- Energy level monitoring
- Break timing optimization

#### Online Learning

- Virtual classroom engagement
- Webinar participation tracking
- Remote workshop facilitation
- Hybrid learning environments

#### Training & Workshops

- Corporate training sessions
- Professional development workshops
- Conference presentations
- Skill-building seminars

### Specific Scenarios

#### **"Lost the Class" Detection**

When multiple students indicate confusion (🤔), educators can immediately pause to clarify concepts before moving forward.

#### **Energy Management**

When fatigue signals (😴) increase, educators can incorporate breaks or energizing activities to restore engagement.

#### **Pacing Optimization**

Consistent positive feedback (👍) indicates appropriate pacing, while mixed signals suggest the need for adjustment.

#### **Silent Assessment**

Anonymous nature allows introverted students or those from cultures that discourage interrupting to provide honest feedback.

## Performance & Scalability

### Current Capabilities

- **Response Time**: <100ms for feedback submission
- **Update Frequency**: 2-second polling intervals
- **Concurrent Users**: Optimized for typical classroom sizes (5-50 students)
- **Session Duration**: Unlimited session length with pause/resume functionality

### Optimization Features

- **Request Cancellation**: Abort controllers prevent memory leaks
- **Polling Control**: Pause updates during focused teaching
- **Error Boundaries**: Graceful degradation without full app crashes
- **Efficient Rendering**: Optimized React components with minimal re-renders

## Deployment & Infrastructure

### Supported Platforms

- **Vercel** (Recommended): Optimized for Next.js applications
- **Docker**: Containerized deployment for custom infrastructure
- **Node.js Hosts**: Compatible with any Node.js hosting service

### Environment Configuration

```env
NEXT_PUBLIC_BASE_URL=https://your-domain.com
# Additional environment variables for production deployment
```

### Future Infrastructure Enhancements

- **WebSocket Integration**: True real-time updates without polling
- **Redis Backend**: Persistent session storage and scaling
- **CDN Integration**: Global distribution for improved performance
- **Analytics Platform**: Usage insights and engagement metrics

## Getting Started

### Quick Start for Educators

1. Visit the VibeCheck application
2. Click "Start Class Check-in"
3. Show the QR code to your students
4. Monitor real-time feedback on your dashboard
5. Adjust your teaching based on class sentiment

### Quick Start for Students

1. Use your device's camera to scan the class QR code
2. Tap how you're feeling about the current lesson
3. Continue participating throughout the class
4. Your feedback helps improve the learning experience

### Development Setup

```bash
# Clone and setup
git clone <repository-url>
cd vibecheck
yarn install

# Start development server
yarn dev

# Open http://localhost:3000
```

## Privacy & Security

### Student Privacy

- **No Personal Data**: No names, emails, or identifying information collected
- **Anonymous Responses**: Feedback cannot be traced to individual students
- **Session Isolation**: Data is not shared between different classes
- **Temporary Storage**: Session data expires automatically

### Security Measures

- **Unique Session IDs**: Cryptographically secure session identifiers
- **Request Validation**: Server-side validation of all submissions
- **Rate Limiting**: Protection against spam or abuse
- **Clean Termination**: Proper cleanup when sessions end

---

This overview provides a comprehensive understanding of VibeCheck's purpose, capabilities, and implementation. For detailed technical implementation information about the design principles that guide the application's development, see the companion document `VibeCheck-Design-Principles.md`.
